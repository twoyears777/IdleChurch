-- Idle Church 0.91.0 (Wunsch Lukas 10.12.2026) – zwei Teile, beide rein additiv (ältere App-Versionen lesen die neuen Felder nicht):
-- 1) Update-Meldung: Meldungen mit art = 'update' zeigt das Spiel im großen Update-Fenster (ältere Versionen: normales Fenster).
--    Verschickt aus dem Admin-Panel über die eigene RPC idlechurch_admin_update_meldung (an alle Konten).
-- 2) Event-Kalender im Admin-Panel: Events aus einer Vorlage (Code-Event) anlegen, verschieben, Belohnungen einstellen.
--    idlechurch_events bekommt vorlage (null = Event aus dem Code) und belohnungen (null = Belohnungen aus dem Code).
--    Das Spiel liest sie über idlechurch_events_lesen (nur bei Schalter 'serverevents' an). Neuer Schalter 'serverevents' = tester.
-- Vor dem Push auf main ausführen.

-- ---------- 1) Update-Meldung ----------
alter table public.idlechurch_meldungen add column if not exists art text not null default '';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'idlechurch_meldungen_art_check') then
    alter table public.idlechurch_meldungen add constraint idlechurch_meldungen_art_check check (art in ('', 'update'));
  end if;
end $$;

create or replace function public.idlechurch_meldung_holen(p_token text, p_mit_bild boolean default false, p_mit_geschenk boolean default false,
  p_mit_booster boolean default false, p_mit_frage boolean default false)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); m public.idlechurch_meldungen;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into m from public.idlechurch_meldungen
    where konto_id = v_konto and gesehen is null and (p_mit_bild or bild = '')
      and (p_mit_geschenk or (segen = 0 and karten = '[]'::jsonb))
      and (p_mit_booster or booster = '')
      and (p_mit_frage or not frage)
    order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf, 'bild', m.bild,
    'segen', m.segen, 'karten', m.karten, 'booster', m.booster, 'frage', m.frage, 'art', m.art);
end $function$;

-- Admin: Update-Meldung an alle Konten { titel (1–80), text (1–600) } → { ok, verschickt }
create or replace function public.idlechurch_admin_update_meldung(p_token text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_n integer;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  if char_length(btrim(coalesce(d ->> 'titel', ''))) not between 1 and 80 or char_length(btrim(coalesce(d ->> 'text', ''))) not between 1 and 600 then
    return json_build_object('fehler', 'ungueltig'); end if;
  insert into public.idlechurch_meldungen (konto_id, titel, text, art)
    select k.id, btrim(d ->> 'titel'), btrim(d ->> 'text'), 'update' from public.idlechurch_konten k;
  get diagnostics v_n = row_count;
  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten)
    values (v_admin, 'update_meldung', 'alle', jsonb_build_object('titel', d ->> 'titel', 'text', d ->> 'text', 'verschickt', v_n));
  return json_build_object('ok', true, 'verschickt', v_n);
end $function$;
revoke all on function public.idlechurch_admin_update_meldung(text, jsonb) from public;
grant execute on function public.idlechurch_admin_update_meldung(text, jsonb) to anon, authenticated;

-- ---------- 2) Event-Kalender ----------
alter table public.idlechurch_events add column if not exists vorlage text;
alter table public.idlechurch_events add column if not exists belohnungen jsonb;

-- Schalter 'serverevents' (tester): werkzeuge/sql/supabase-0.91.0-schalter-serverevents.sql

-- Spiel: Events aus dem Kalender + geänderte Belohnungen → [{ id, vorlage, start, ende, ranglisteEnde, belohnungBis, testStart, ankuendigungAb, belohnungen }]
create or replace function public.idlechurch_events_lesen()
 returns json language sql stable security definer set search_path to ''
as $function$
  select coalesce(json_agg(json_build_object('id', id, 'vorlage', vorlage, 'start', start, 'ende', ende, 'ranglisteEnde', rangliste_ende,
    'belohnungBis', belohnung_bis, 'testStart', test_start, 'ankuendigungAb', ankuendigung_ab, 'belohnungen', belohnungen) order by start), '[]'::json)
  from public.idlechurch_events where vorlage is not null or belohnungen is not null;
$function$;
revoke all on function public.idlechurch_events_lesen() from public;
grant execute on function public.idlechurch_events_lesen() to anon, authenticated;

-- Admin: Kalender (prüft die Admin-Sitzung selbst, schreibt ins Protokoll). Verschieben läuft über idlechurch_admin('event_zeiten').
--   liste                                                                → { events: [...], serverevents, eventzeiten }
--   anlegen     { event, vorlage, start, ende, rangliste_ende, belohnung_bis, belohnungen? }  neues Event + Schalter 'event:<id>' = tester
--   belohnungen { event, belohnungen | null }                            null = wieder die aus dem Code
--   loeschen    { event }                                                nur Kalender-Events vor dem Start ohne Teilnehmer
create or replace function public.idlechurch_admin_kalender(p_token text, p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_id text := d ->> 'event';
  v_b jsonb := d -> 'belohnungen';
  v_text text;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;

  if p_aktion = 'liste' then
    return json_build_object(
      'events', (select coalesce(json_agg(json_build_object('id', e.id, 'vorlage', e.vorlage, 'start', e.start, 'ende', e.ende,
          'rangliste_ende', e.rangliste_ende, 'belohnung_bis', e.belohnung_bis, 'test_start', e.test_start, 'ankuendigung_ab', e.ankuendigung_ab,
          'zeiten_geaendert', e.zeiten_geaendert, 'belohnungen', e.belohnungen,
          'teilnehmer', (select count(*) from public.idlechurch_event_rangliste r where r.event_id = e.id),
          'schalter', (select s.stufe from public.idlechurch_schalter s where s.name = 'event:' || e.id)) order by e.start), '[]'::json)
          from public.idlechurch_events e),
      'serverevents', (select stufe from public.idlechurch_schalter where name = 'serverevents'),
      'eventzeiten', (select stufe from public.idlechurch_schalter where name = 'eventzeiten'));
  end if;

  -- Belohnungen: null oder Liste mit 1–12 Staffeln (Objekte); Feinprüfung im Panel und im Spiel (js/logik/eventbelohnungen.js)
  if v_b is not null and jsonb_typeof(v_b) <> 'null' and (jsonb_typeof(v_b) <> 'array' or jsonb_array_length(v_b) not between 1 and 12
      or exists (select 1 from jsonb_array_elements(v_b) x where jsonb_typeof(x) <> 'object') or length(v_b::text) > 4000) then
    return json_build_object('fehler', 'ungueltig');
  end if;
  if v_b is not null and jsonb_typeof(v_b) = 'null' then v_b := null; end if;

  if p_aktion = 'anlegen' then
    if coalesce(v_id, '') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(v_id) not between 3 and 40
       or coalesce(d ->> 'vorlage', '') !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(d ->> 'vorlage') > 40 then
      return json_build_object('fehler', 'ungueltig'); end if;
    if exists (select 1 from public.idlechurch_events where id = v_id) then return json_build_object('fehler', 'schon_da'); end if;
    begin
      insert into public.idlechurch_events (id, vorlage, start, ende, rangliste_ende, belohnung_bis, sterne_basis, sterne_hoch, zeiten_geaendert, belohnungen)
      select v_id, d ->> 'vorlage', (d ->> 'start')::timestamptz, (d ->> 'ende')::timestamptz, (d ->> 'rangliste_ende')::timestamptz,
        (d ->> 'belohnung_bis')::timestamptz,
        coalesce((select sterne_basis from public.idlechurch_events where id = d ->> 'vorlage'), 1e10),
        coalesce((select sterne_hoch from public.idlechurch_events where id = d ->> 'vorlage'), 3),
        now(), v_b
      where (d ->> 'start')::timestamptz < (d ->> 'ende')::timestamptz
        and (d ->> 'rangliste_ende')::timestamptz > (d ->> 'start')::timestamptz
        and (d ->> 'belohnung_bis')::timestamptz >= (d ->> 'rangliste_ende')::timestamptz
      returning id into v_text;
    exception when others then return json_build_object('fehler', 'ungueltig');
    end;
    if v_text is null then return json_build_object('fehler', 'ungueltig'); end if;
    insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung)
    values ('event:' || v_id, 'tester', 'Event ' || v_id, 'Event aus dem Kalender (Vorlage ' || (d ->> 'vorlage') || '). Aus = das Event läuft nicht.')
    on conflict (name) do nothing;

  elsif p_aktion = 'belohnungen' then
    update public.idlechurch_events set belohnungen = v_b where id = v_id returning id into v_text;
    if v_text is null then return json_build_object('fehler', 'nicht_gefunden'); end if;

  elsif p_aktion = 'loeschen' then
    delete from public.idlechurch_events e where e.id = v_id and e.vorlage is not null and e.start > now()
      and not exists (select 1 from public.idlechurch_event_rangliste r where r.event_id = e.id)
      returning e.id into v_text;
    if v_text is null then return json_build_object('fehler', 'ungueltig'); end if;
    delete from public.idlechurch_schalter where name = 'event:' || v_id;

  else
    return json_build_object('fehler', 'unbekannt');
  end if;

  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten) values (v_admin, 'kalender_' || p_aktion, coalesce(v_id, ''), d);
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_admin_kalender(text, text, jsonb) from public;
grant execute on function public.idlechurch_admin_kalender(text, text, jsonb) to anon, authenticated;
