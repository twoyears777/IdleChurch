-- Idle Church 1.9.0 – Umzug auf idlechurch.de (Wunsch Lukas 17.12.2026).
-- Die alte Adresse (twoyears777.github.io/IdleChurch) legt den kompletten Gerätespeicher (alle idlechurch_*-Einträge, als
-- Text) unter einem Einmal-Code ab; die neue Adresse holt ihn mit dem Code ab. Der Code bleibt 60 Tage gültig und kann
-- mehrfach abgeholt werden (Abbruch, Safari ↔ Homebildschirm-App haben auf dem iPhone getrennte Speicher).
-- Nur die alte Seite (mit dem geheimen Schlüssel aus ihrem Speicher) kann den Stand unter demselben Code erneuern und
-- nachsehen, ob er abgeholt wurde. Rein additiv; vor dem Push auf main ausführen (Migration „idlechurch_1_9_0_umzug“).

create table if not exists public.idlechurch_umzug (
  code text primary key check (code ~ '^[A-Z2-9]{8}$'),
  schluessel_hash text not null,
  daten text not null,
  erstellt timestamptz not null default now(),
  aktualisiert timestamptz not null default now(),
  abgeholt timestamptz,
  abgeholt_anzahl integer not null default 0
);
alter table public.idlechurch_umzug enable row level security;
revoke all on public.idlechurch_umzug from anon, authenticated;

-- Code: 8 Zeichen ohne Verwechsler (kein I, O, 0, 1) → 32^8 ≈ 10^12 Möglichkeiten
create or replace function public.idlechurch_umzug_neuer_code()
 returns text language plpgsql volatile set search_path to ''
as $function$
declare
  zeichen constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea := uuid_send(gen_random_uuid());
  c text := '';
begin
  for i in 0..7 loop c := c || substr(zeichen, (get_byte(b, i) % 32) + 1, 1); end loop;
  return c;
end $function$;
revoke all on function public.idlechurch_umzug_neuer_code() from public, anon, authenticated;

create or replace function public.idlechurch_umzug_code_sauber(p_code text)
 returns text language sql immutable set search_path to ''
as $function$ select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) $function$;
revoke all on function public.idlechurch_umzug_code_sauber(text) from public, anon, authenticated;

-- Ablegen (alte Seite): mit p_code + passendem Schlüssel wird der Stand unter demselben Code erneuert, sonst neuer Code.
-- → { code } | { fehler: 'daten' | 'schluessel' | 'voll' }
create or replace function public.idlechurch_umzug_ablegen(p_daten text, p_schluessel text, p_code text default null)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_code text; v_hash text;
begin
  if p_daten is null or length(p_daten) < 2 or length(p_daten) > 5000000 then return json_build_object('fehler', 'daten'); end if;
  if p_schluessel is null or length(p_schluessel) < 16 or length(p_schluessel) > 100 then return json_build_object('fehler', 'schluessel'); end if;
  v_hash := md5(p_schluessel);
  delete from public.idlechurch_umzug where aktualisiert < now() - interval '60 days';
  if p_code is not null then
    update public.idlechurch_umzug set daten = p_daten, aktualisiert = now(), abgeholt = null
      where code = public.idlechurch_umzug_code_sauber(p_code) and schluessel_hash = v_hash
      returning code into v_code;
    if v_code is not null then return json_build_object('code', v_code); end if;
  end if;
  if (select count(*) from public.idlechurch_umzug where erstellt > now() - interval '1 minute') > 300 then
    return json_build_object('fehler', 'voll');
  end if;
  for i in 1..10 loop
    v_code := public.idlechurch_umzug_neuer_code();
    begin
      insert into public.idlechurch_umzug (code, schluessel_hash, daten) values (v_code, v_hash, p_daten);
      return json_build_object('code', v_code);
    exception when unique_violation then null;
    end;
  end loop;
  return json_build_object('fehler', 'voll');
end $function$;
revoke all on function public.idlechurch_umzug_ablegen(text, text, text) from public;
grant execute on function public.idlechurch_umzug_ablegen(text, text, text) to anon, authenticated;

-- Abholen (neue Seite): → { daten, zeit (ms) } | { fehler: 'unbekannt' }
create or replace function public.idlechurch_umzug_holen(p_code text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare u public.idlechurch_umzug;
begin
  update public.idlechurch_umzug set abgeholt = now(), abgeholt_anzahl = abgeholt_anzahl + 1
    where code = public.idlechurch_umzug_code_sauber(p_code) and aktualisiert > now() - interval '60 days'
    returning * into u;
  if u.code is null then return json_build_object('fehler', 'unbekannt'); end if;
  return json_build_object('daten', u.daten, 'zeit', floor(extract(epoch from u.aktualisiert) * 1000));
end $function$;
revoke all on function public.idlechurch_umzug_holen(text) from public;
grant execute on function public.idlechurch_umzug_holen(text) to anon, authenticated;

-- Status (alte Seite): wurde der zuletzt abgelegte Stand schon abgeholt? → { abgeholt: bool } | { fehler: 'unbekannt' }
create or replace function public.idlechurch_umzug_status(p_code text, p_schluessel text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare u public.idlechurch_umzug;
begin
  select * into u from public.idlechurch_umzug
    where code = public.idlechurch_umzug_code_sauber(p_code) and schluessel_hash = md5(coalesce(p_schluessel, ''));
  if u.code is null then return json_build_object('fehler', 'unbekannt'); end if;
  return json_build_object('abgeholt', u.abgeholt is not null);
end $function$;
revoke all on function public.idlechurch_umzug_status(text, text) from public;
grant execute on function public.idlechurch_umzug_status(text, text) to anon, authenticated;

-- Schalter 'umzug' und 'umzugpflicht': werkzeuge/sql/supabase-1.9.0-schalter-umzug.sql
