-- Idle Church 0.91.0: Koop live (Wunsch Lukas 10.12.2026: „Gleichzeitig zu spielen ist bei der Latenz eine Qual“)
-- Beim Release VOR dem Push einspielen (rückwärtsverträglich: alte Handys ignorieren die neuen Felder).
--  1. Jede Partie bekommt einen geheimen Kanal-Namen (kanal). Nur die beiden Spieler sehen ihn (idlechurch_koop_sicht).
--  2. Trigger: Bei jeder Änderung einer Partie (Kauf, Bau, Status) und jeder neuen Chat-Nachricht schickt der Server über
--     Supabase Realtime ein kurzes Signal OHNE Inhalt an den Kanal 'idlechurch-koop-<kanal>'. Die Handys holen dann den Stand
--     über die RPCs (idlechurch_koop_lesen / idlechurch_koop_chat_lesen). Online-Anzeige = Realtime Presence im selben Kanal.
--  3. Chat: Tabelle idlechurch_koop_chat (RLS, nur über RPCs), höchstens 120 Zeichen, die letzten 30 je Partie bleiben,
--     beim Ende der Partie (gewonnen/aufgegeben) wird der Chat gelöscht. Sperre: höchstens 1 Nachricht pro 1,5 s je Spieler.
--     Werte stehen auch in js/inhalte/koop.js (chatMaxZeichen, chatAnzahl); tests/koop.test.mjs vergleicht sie.

alter table public.idlechurch_koop add column if not exists kanal text not null default replace(gen_random_uuid()::text, '-', '');

create table if not exists public.idlechurch_koop_chat (
  id bigserial primary key,
  partie bigint not null references public.idlechurch_koop(id) on delete cascade,
  von text not null check (von in ('a', 'b')),
  text text not null,
  zeit timestamptz not null default now()
);
create index if not exists idlechurch_koop_chat_partie on public.idlechurch_koop_chat (partie, id);
alter table public.idlechurch_koop_chat enable row level security;
revoke all on public.idlechurch_koop_chat from anon, authenticated;

-- Signal an beide Handys (Fehler bei Realtime dürfen nie einen Kauf verhindern)
create or replace function public.idlechurch_koop_signal(p_kanal text, p_art text, p_wert bigint)
 returns void language plpgsql security definer set search_path to ''
as $function$
begin
  perform realtime.send(jsonb_build_object('wert', p_wert), p_art, 'idlechurch-koop-' || p_kanal, false);
exception when others then null;
end $function$;
revoke all on function public.idlechurch_koop_signal(text, text, bigint) from public, anon, authenticated;

create or replace function public.idlechurch_koop_geaendert()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
begin
  if new.stand is distinct from old.stand or new.status is distinct from old.status
     or new.bau_a is distinct from old.bau_a or new.bau_b is distinct from old.bau_b then
    perform public.idlechurch_koop_signal(new.kanal, 'stand', new.stand);
  end if;
  if new.status is distinct from old.status and new.status not in ('eingeladen', 'laufend') then
    delete from public.idlechurch_koop_chat where partie = new.id;
  end if;
  return null;
end $function$;
drop trigger if exists idlechurch_koop_geaendert on public.idlechurch_koop;
create trigger idlechurch_koop_geaendert after update on public.idlechurch_koop
  for each row execute function public.idlechurch_koop_geaendert();

create or replace function public.idlechurch_koop_chat_neu()
 returns trigger language plpgsql security definer set search_path to ''
as $function$
declare v_kanal text;
begin
  select kanal into v_kanal from public.idlechurch_koop where id = new.partie;
  if v_kanal is not null then perform public.idlechurch_koop_signal(v_kanal, 'chat', new.id); end if;
  return null;
end $function$;
drop trigger if exists idlechurch_koop_chat_neu on public.idlechurch_koop_chat;
create trigger idlechurch_koop_chat_neu after insert on public.idlechurch_koop_chat
  for each row execute function public.idlechurch_koop_chat_neu();

-- Sicht wie in 0.88.0, dazu kanal, chatId (neueste Nachricht) und chatPartner (neueste Nachricht des Partners)
create or replace function public.idlechurch_koop_sicht(p_id bigint, p_konto uuid)
 returns json language plpgsql stable security definer set search_path to ''
as $function$
declare p public.idlechurch_koop; v_a boolean; v_partner text; v_sek double precision; v_chat bigint; v_chat_partner bigint;
begin
  select * into p from public.idlechurch_koop where id = p_id;
  if p.id is null then return null; end if;
  v_a := p.konto_a = p_konto;
  select benutzername into v_partner from public.idlechurch_konten where id = case when v_a then p.konto_b else p.konto_a end;
  v_sek := case when p.status = 'laufend' then greatest(0, extract(epoch from now() - p.stand_zeit)) else 0 end;
  select max(c.id), max(c.id) filter (where c.von <> case when v_a then 'a' else 'b' end) into v_chat, v_chat_partner
    from public.idlechurch_koop_chat c where c.partie = p.id;
  return json_build_object(
    'id', p.id, 'status', p.status, 'ich', case when v_a then 'a' else 'b' end, 'partner', v_partner,
    'plaetze', p.plaetze, 'stufen', p.stufen, 'faktoren', p.faktoren,
    'charaktereIch', case when v_a then p.charaktere_a else p.charaktere_b end,
    'charakterePartner', case when v_a then p.charaktere_b else p.charaktere_a end,
    'bauIch', case when v_a then p.bau_a else p.bau_b end,
    'bauPartner', case when v_a then p.bau_b else p.bau_a end,
    'spenden', p.spenden + p.rate * v_sek, 'rate', p.rate, 'stand', p.stand,
    'gestartet', (extract(epoch from p.gestartet) * 1000)::bigint, 'ende', (extract(epoch from p.ende) * 1000)::bigint,
    'aufgegebenIch', p.aufgegeben_von = p_konto,
    'belohnt', case when v_a then p.belohnt_a else p.belohnt_b end,
    'kanal', case when p.status = 'laufend' then p.kanal else null end,
    'chatId', coalesce(v_chat, 0), 'chatPartner', coalesce(v_chat_partner, 0));
end $function$;

-- Chat lesen: die letzten 30 Nachrichten der Partie (älteste zuerst), ich = selbst geschrieben
create or replace function public.idlechurch_koop_chat_lesen(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_ich text;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into p from public.idlechurch_koop where id = p_id;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  v_ich := case when v_konto = p.konto_a then 'a' else 'b' end;
  return json_build_object('ok', true, 'nachrichten', coalesce((
    select json_agg(json_build_object('id', x.id, 'ich', x.von = v_ich, 'text', x.text, 'zeit', (extract(epoch from x.zeit) * 1000)::bigint) order by x.id)
    from (select * from public.idlechurch_koop_chat c where c.partie = p.id order by c.id desc limit 30) x), '[]'::json));
end $function$;

-- Chat schreiben: nur in einer laufenden Partie, 1–120 Zeichen (Steuerzeichen werden zu Leerzeichen), höchstens 1 pro 1,5 s
create or replace function public.idlechurch_koop_schreiben(p_token text, p_id bigint, p_text text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_ich text; v_text text; v_id bigint;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  v_text := btrim(regexp_replace(coalesce(p_text, ''), '[[:cntrl:]]+', ' ', 'g'));
  if char_length(v_text) not between 1 and 120 then return json_build_object('fehler', 'wert'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'laufend' then return json_build_object('fehler', 'status'); end if;
  v_ich := case when v_konto = p.konto_a then 'a' else 'b' end;
  if exists (select 1 from public.idlechurch_koop_chat c where c.partie = p.id and c.von = v_ich and c.zeit > now() - interval '1.5 seconds') then
    return json_build_object('fehler', 'zu_schnell'); end if;
  insert into public.idlechurch_koop_chat (partie, von, text) values (p.id, v_ich, v_text) returning id into v_id;
  delete from public.idlechurch_koop_chat c where c.partie = p.id
    and c.id not in (select c2.id from public.idlechurch_koop_chat c2 where c2.partie = p.id order by c2.id desc limit 30);
  return json_build_object('ok', true, 'id', v_id);
end $function$;

grant execute on function public.idlechurch_koop_chat_lesen(text, bigint) to anon, authenticated;
grant execute on function public.idlechurch_koop_schreiben(text, bigint, text) to anon, authenticated;
revoke all on function public.idlechurch_koop_geaendert() from public, anon, authenticated;
revoke all on function public.idlechurch_koop_chat_neu() from public, anon, authenticated;
revoke all on function public.idlechurch_koop_chat_lesen(text, bigint) from public;
revoke all on function public.idlechurch_koop_schreiben(text, bigint, text) from public;

-- ---------- Charaktere auf der Koop-Karte (Wunsch Lukas 11.12.2026): Timotheus bringt Spenden aufs gemeinsame Konto ----------
-- Jeder Spieler hat eigene Counter (auf dem Handy). Der Server prüft nur: Timotheus ist in der Partie, höchstens 180 Minuten
-- Hochrechnung (Timotheus Lv. 30), höchstens 1× je 4 Stunden je Spieler (kürzeste Wartezeit Lv. 30 = 4 h 20 min).
alter table public.idlechurch_koop add column if not exists bonus_a timestamptz;
alter table public.idlechurch_koop add column if not exists bonus_b timestamptz;

create or replace function public.idlechurch_koop_bonus(p_token text, p_id bigint, p_minuten double precision)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_a boolean; v_seit timestamptz;
  v_spenden double precision; v_betrag double precision;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_minuten is null or p_minuten not between 1 and 180 then return json_build_object('fehler', 'wert'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'laufend' then return json_build_object('fehler', 'status', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  if not (coalesce(p.charaktere_a, '[]'::jsonb) || coalesce(p.charaktere_b, '[]'::jsonb)) @> '[{"id":"timotheus"}]'::jsonb then
    return json_build_object('fehler', 'wert'); end if;
  v_a := v_konto = p.konto_a;
  v_seit := coalesce(case when v_a then p.bonus_a else p.bonus_b end, p.gestartet);
  if v_seit > now() - interval '4 hours' then return json_build_object('fehler', 'zu_schnell', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_spenden := p.spenden + p.rate * greatest(0, extract(epoch from now() - p.stand_zeit));
  v_betrag := p.rate * p_minuten * 60;
  update public.idlechurch_koop set spenden = v_spenden + v_betrag, stand_zeit = now(), stand = stand + 1,
    bonus_a = case when v_a then now() else bonus_a end, bonus_b = case when v_a then bonus_b else now() end
    where id = p_id;
  return json_build_object('ok', true, 'betrag', v_betrag, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;
revoke all on function public.idlechurch_koop_bonus(text, bigint, double precision) from public;
grant execute on function public.idlechurch_koop_bonus(text, bigint, double precision) to anon, authenticated;
