-- Idle Church 1.45.0 – Hiram: neue Bugs wecken sofort eine Claude-Sitzung (Wunsch Lukas 02.01.2027: „jemand meldet um 3 uhr nachts ein bug.
-- Du reagierst sofort und fixt ihr direkt während ich schlafe“, „der soll auch tagsüber laufen“). Regeln: .claude/skills/hiram/SKILL.md
-- Hiram hat KEINEN Datenbank-Zugang, nur idlechurch_hiram mit eigenem Schlüssel (Kopfzeile x-hiram-key, hier nur als Hash).
-- Der Weck-Schlüssel (Token der geplanten Aufgabe) liegt im Tresor (Vault). Notaus: Admin-Panel → Hiram.

create table if not exists public.idlechurch_hiram (
  eins boolean primary key default true check (eins),
  an boolean not null default false,
  schluessel_hash text not null default '',
  aufgabe text not null default '' check (aufgabe ~ '^(trig_[A-Za-z0-9]{10,60})?$'),
  lauf_start timestamptz,
  lauf_da timestamptz,
  fehlstarts integer not null default 0,
  anfrage bigint
);
insert into public.idlechurch_hiram default values on conflict do nothing;

create table if not exists public.idlechurch_hiram_bugs (
  feedback_id bigint primary key references public.idlechurch_feedback(id) on delete cascade,
  stand text not null default 'dran' check (stand in ('dran', 'gefixt', 'lukas', 'kein_bug', 'nicht_nachstellbar')),
  versuche integer not null default 0,
  antworten integer not null default 0,
  bericht text not null default '',
  geaendert timestamptz not null default now()
);
create table if not exists public.idlechurch_hiram_log (
  id bigint generated always as identity primary key,
  zeit timestamptz not null default now(),
  aktion text not null,
  text text not null default ''
);
alter table public.idlechurch_hiram enable row level security;
alter table public.idlechurch_hiram_bugs enable row level security;
alter table public.idlechurch_hiram_log enable row level security;
revoke all on public.idlechurch_hiram, public.idlechurch_hiram_bugs, public.idlechurch_hiram_log from anon, authenticated;

-- Bugs, um die sich Hiram noch kümmern soll (höchstens 2 Versuche, nichts Uraltes)
create or replace function public.idlechurch_hiram_offen()
 returns table(id bigint) language sql stable security definer set search_path to ''
as $function$
  select f.id from public.idlechurch_feedback f left join public.idlechurch_hiram_bugs b on b.feedback_id = f.id
  where f.art = 'bug' and not f.erledigt and f.erstellt > now() - interval '7 days'
    and (b.feedback_id is null or (b.stand = 'dran' and b.versuche < 2));
$function$;
revoke all on function public.idlechurch_hiram_offen() from public, anon, authenticated;

-- Wecker, läuft jede Minute: immer nur ein Lauf zur Zeit, höchstens 12 am Tag, nach 3 Fehlstarts in Folge Schluss
create or replace function public.idlechurch_hiram_wecken(p_probe boolean default false)
 returns text language plpgsql security definer set search_path to ''
as $function$
declare h public.idlechurch_hiram; v_token text; v_anfrage bigint;
begin
  select * into h from public.idlechurch_hiram for update;
  if not h.an and not p_probe then return 'aus'; end if;
  if h.lauf_start is not null and h.lauf_start > now() - interval '90 minutes' then return 'laeuft'; end if;
  if not p_probe then
    if not exists (select 1 from public.idlechurch_hiram_offen()) then return 'nichts'; end if;
    if h.fehlstarts >= 3 then return 'fehlstarts'; end if;
  end if;
  if (select count(*) from public.idlechurch_hiram_log where aktion = 'geweckt' and zeit > now() - interval '24 hours') >= 12 then return 'grenze'; end if;
  select decrypted_secret into v_token from vault.decrypted_secrets where name = 'idlechurch_hiram_wecker';
  if h.aufgabe = '' or coalesce(v_token, '') = '' then return 'kein_wecker'; end if;
  select net.http_post(
    url := 'https://api.anthropic.com/v1/claude_code/routines/' || h.aufgabe || '/fire',
    headers := jsonb_build_object('Authorization', 'Bearer ' || v_token, 'Content-Type', 'application/json',
      'anthropic-version', '2023-06-01', 'anthropic-beta', 'experimental-cc-routine-2026-04-01'),
    body := jsonb_build_object('text', case when p_probe then 'probelauf' else 'neuer bug' end), -- nie Spielertext mitschicken
    timeout_milliseconds := 20000) into v_anfrage;
  update public.idlechurch_hiram set lauf_start = now(), lauf_da = null, fehlstarts = fehlstarts + 1, anfrage = v_anfrage where eins;
  insert into public.idlechurch_hiram_log (aktion, text) values ('geweckt', case when p_probe then 'Probelauf' else '' end);
  return 'geweckt';
end $function$;
revoke all on function public.idlechurch_hiram_wecken(boolean) from public, anon, authenticated;
select cron.schedule('hiram-wecken', '* * * * *', $$select public.idlechurch_hiram_wecken()$$);

-- Hirams einziger Zugang
create or replace function public.idlechurch_hiram(p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  h public.idlechurch_hiram; d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_key text := coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-hiram-key', '');
  v_id bigint; v_konto uuid; v_name text; v_text text; v_titel text; v_knopf text; v_zahl integer;
begin
  select * into h from public.idlechurch_hiram for update;
  if h.schluessel_hash = '' or char_length(v_key) < 32
    or encode(extensions.digest(v_key, 'sha256'), 'hex') <> h.schluessel_hash then return json_build_object('fehler', 'schluessel'); end if;

  if p_aktion = 'start' then
    update public.idlechurch_hiram set lauf_da = now(), fehlstarts = 0 where eins;
    return json_build_object('an', h.an,
      'live_heute', (select count(*) from public.idlechurch_hiram_log where aktion = 'live' and zeit > now() - interval '24 hours'), 'live_max', 3,
      'bugs', (select coalesce(json_agg(x order by x.id), '[]'::json) from (
        select f.id, f.text, f.version, f.geraet, f.erstellt, coalesce(b.versuche, 0) as versuche, coalesce(b.antworten, 0) as antworten
        from public.idlechurch_feedback f left join public.idlechurch_hiram_bugs b on b.feedback_id = f.id
        where f.id in (select o.id from public.idlechurch_hiram_offen() o) order by f.id limit 5) x));
  elsif p_aktion = 'pruefen' then -- Abstürze je Version in den letzten 24 Stunden
    return (select coalesce(json_agg(x), '[]'::json) from (
      select version, art, sum(anzahl)::int as anzahl, max(zeit) as zuletzt from public.idlechurch_fehler
      where zeit > now() - interval '24 hours' group by version, art order by version desc, art limit 40) x);
  elsif p_aktion = 'zurueck' then -- eigenen Hotfix zurücknehmen geht immer, auch wenn ausgeschaltet
    insert into public.idlechurch_hiram_log (aktion, text) values ('zurueck', left(coalesce(d ->> 'version', ''), 20));
    return json_build_object('ok', true);
  elsif p_aktion = 'ende' then
    update public.idlechurch_hiram set lauf_start = null, lauf_da = null where eins;
    insert into public.idlechurch_hiram_log (aktion, text) values ('ende', left(coalesce(d ->> 'bericht', ''), 1000));
    return json_build_object('ok', true);
  end if;

  if not h.an then return json_build_object('fehler', 'aus'); end if;

  if p_aktion = 'live' then -- kurz vor dem Push: darf der Hotfix raus?
    if coalesce(d ->> 'version', '') !~ '^\d+\.\d+\.\d+-\d+$' then return json_build_object('fehler', 'version'); end if;
    if (select count(*) from public.idlechurch_hiram_log where aktion = 'live' and zeit > now() - interval '24 hours') >= 3 then
      return json_build_object('fehler', 'grenze'); end if;
    if exists (select 1 from public.idlechurch_match_runden where art = 'freunde' and zeit > now() - interval '15 minutes') then
      return json_build_object('fehler', 'desert_laeuft'); end if;
    insert into public.idlechurch_hiram_log (aktion, text) values ('live', d ->> 'version');
    return json_build_object('ok', true);
  end if;

  -- ab hier geht es um einen Bug
  if jsonb_typeof(d -> 'id') is distinct from 'number' then return json_build_object('fehler', 'ungueltig'); end if;
  v_id := (d ->> 'id')::bigint;
  select f.konto_id, k.benutzername into v_konto, v_name from public.idlechurch_feedback f
    join public.idlechurch_konten k on k.id = f.konto_id where f.id = v_id and f.art = 'bug' and f.erstellt > now() - interval '8 days';
  if v_konto is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  if p_aktion = 'nehmen' then
    if not exists (select 1 from public.idlechurch_hiram_offen() o where o.id = v_id) then return json_build_object('fehler', 'nicht_offen'); end if;
    insert into public.idlechurch_hiram_bugs (feedback_id, versuche) values (v_id, 1)
      on conflict (feedback_id) do update set versuche = public.idlechurch_hiram_bugs.versuche + 1, geaendert = now();
    return json_build_object('ok', true);
  elsif p_aktion = 'antwort' then -- Nachricht an den Spieler: nie Segen oder Karten, höchstens 2 je Bug, {name} setzt der Server ein
    v_titel := btrim(coalesce(d ->> 'titel', '')); v_knopf := btrim(coalesce(d ->> 'knopf', ''));
    v_text := replace(btrim(coalesce(d ->> 'text', '')), '{name}', v_name);
    if char_length(v_titel) not between 1 and 80 or char_length(v_text) not between 1 and 600 or char_length(v_knopf) > 40 then
      return json_build_object('fehler', 'laenge'); end if;
    update public.idlechurch_hiram_bugs set antworten = antworten + 1, geaendert = now() where feedback_id = v_id and antworten < 2;
    get diagnostics v_zahl = row_count;
    if v_zahl = 0 then return json_build_object('fehler', 'nicht_erlaubt'); end if;
    insert into public.idlechurch_meldungen (konto_id, titel, text, knopf) values (v_konto, v_titel, v_text, v_knopf);
    insert into public.idlechurch_hiram_log (aktion, text) values ('antwort', '#' || v_id || ': ' || v_text);
    return json_build_object('ok', true);
  elsif p_aktion = 'fertig' then
    if coalesce(d ->> 'stand', '') not in ('gefixt', 'lukas', 'kein_bug', 'nicht_nachstellbar') then return json_build_object('fehler', 'stand'); end if;
    update public.idlechurch_hiram_bugs set stand = d ->> 'stand', bericht = left(coalesce(d ->> 'bericht', ''), 1000), geaendert = now() where feedback_id = v_id;
    get diagnostics v_zahl = row_count;
    if v_zahl = 0 then return json_build_object('fehler', 'nicht_erlaubt'); end if;
    if d ->> 'stand' in ('gefixt', 'kein_bug') then update public.idlechurch_feedback set erledigt = true where id = v_id; end if;
    insert into public.idlechurch_hiram_log (aktion, text) values (d ->> 'stand', '#' || v_id || ': ' || left(coalesce(d ->> 'bericht', ''), 1000));
    return json_build_object('ok', true);
  end if;
  return json_build_object('fehler', 'unbekannt');
end $function$;
revoke all on function public.idlechurch_hiram(text, jsonb) from public;
grant execute on function public.idlechurch_hiram(text, jsonb) to anon, authenticated;

-- Admin-Panel: 'stand' | 'an' { an } | 'schluessel' → einmal der neue Schlüssel | 'wecker' { aufgabe, token } | 'probe'
-- Jedes update braucht ein where: über die API läuft safeupdate (Fehler 400 im Panel, 02.01.2027).
create or replace function public.idlechurch_admin_hiram(p_token text, p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token); d jsonb := coalesce(p_daten, '{}'::jsonb);
  h public.idlechurch_hiram; v_neu text; v_id uuid;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into h from public.idlechurch_hiram;
  if p_aktion = 'stand' then
    return json_build_object('an', h.an, 'schluessel', h.schluessel_hash <> '', 'aufgabe', h.aufgabe,
      'wecker', exists (select 1 from vault.secrets where name = 'idlechurch_hiram_wecker'),
      'laeuft', h.lauf_start is not null and h.lauf_start > now() - interval '90 minutes', 'da', h.lauf_da, 'fehlstarts', h.fehlstarts,
      'antwort', (select r.status_code from net._http_response r where r.id = h.anfrage),
      'log', (select coalesce(json_agg(x order by x.id desc), '[]'::json) from (
        select id, zeit, aktion, text from public.idlechurch_hiram_log order by id desc limit 60) x));
  elsif p_aktion = 'an' then
    if jsonb_typeof(d -> 'an') is distinct from 'boolean' then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_hiram set an = (d ->> 'an')::boolean, fehlstarts = 0 where eins;
  elsif p_aktion = 'schluessel' then
    v_neu := encode(extensions.gen_random_bytes(32), 'hex');
    update public.idlechurch_hiram set schluessel_hash = encode(extensions.digest(v_neu, 'sha256'), 'hex') where eins;
  elsif p_aktion = 'wecker' then
    if coalesce(d ->> 'aufgabe', '') !~ '^trig_[A-Za-z0-9]{10,60}$' or char_length(btrim(coalesce(d ->> 'token', ''))) not between 20 and 500 then
      return json_build_object('fehler', 'ungueltig'); end if;
    select id into v_id from vault.secrets where name = 'idlechurch_hiram_wecker';
    if v_id is null then perform vault.create_secret(btrim(d ->> 'token'), 'idlechurch_hiram_wecker');
    else perform vault.update_secret(v_id, btrim(d ->> 'token')); end if;
    update public.idlechurch_hiram set aufgabe = d ->> 'aufgabe', fehlstarts = 0 where eins;
  elsif p_aktion = 'probe' then
    return json_build_object('ok', true, 'ergebnis', public.idlechurch_hiram_wecken(true));
  else
    return json_build_object('fehler', 'unbekannt');
  end if;
  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten) values (v_admin, 'hiram_' || p_aktion, 'hiram',
    case when p_aktion = 'an' then jsonb_build_object('an', d -> 'an') else '{}'::jsonb end); -- nie Schlüssel ins Protokoll
  return json_build_object('ok', true, 'neu', v_neu);
end $function$;
revoke all on function public.idlechurch_admin_hiram(text, text, jsonb) from public;
grant execute on function public.idlechurch_admin_hiram(text, text, jsonb) to anon, authenticated;
