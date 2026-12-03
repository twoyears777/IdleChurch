-- Idle Church 0.25.0 – anonyme Nutzungsdaten (Auftrag Lukas „Nutzungsdaten sammeln“, Plan B). Additiv, schon vor dem Release
-- angewendet (Supabase-Projekt „manna“, apply_migration „idlechurch_0250_nutzungsdaten“). Die Live-App 0.24.x ruft das nicht auf.
-- Keine Geräte-/Konto-ID: jede Meldung wird sofort in Tages-Summen eingerechnet (nur gesammelt auswertbar, keine Einzelzeilen).
-- Nur über die Funktion erreichbar (RLS an, keine Policies), Eingaben geprüft und begrenzt, Rate-Limit gesamt pro Minute.
-- Client: js/logik/nutzung.js (Zählen), js/system/nutzung.js (Senden). Auswertung: Skill „Werte live checken“.

-- Quellen (richtung 1) und Senken (richtung -1) der Währungen spenden/segen/karten, je Tag, Version, grobe Prestige-Stufe
create table if not exists public.idlechurch_nutzung_summen (
  tag date not null, version text not null, stufe integer not null,
  waehrung text not null, quelle text not null, richtung smallint not null,
  betrag double precision not null default 0, anzahl bigint not null default 0,
  primary key (tag, version, stufe, waehrung, quelle, richtung)
);
-- Meilensteine: art 'bau' (erster Bau je Platz/Ministry im Lauf, Zeit seit Laufbeginn) und 'prestige' (Segen/Karten,
-- platz = gebaute Plätze; Zeiten stehen schon in idlechurch_prestige_zeiten). zeit_klasse = Untergrenze aktive Minuten.
create table if not exists public.idlechurch_nutzung_meilensteine (
  tag date not null, version text not null, stufe integer not null,
  art text not null, ziel text not null, platz smallint not null, zeit_klasse integer not null,
  anzahl bigint not null default 0, aktiv_sek_summe double precision not null default 0, echt_sek_summe double precision not null default 0,
  segen_summe double precision not null default 0, karten_summe bigint not null default 0,
  primary key (tag, version, stufe, art, ziel, platz, zeit_klasse)
);
-- Sitzungsdauer: klasse_sek = Untergrenze in Sekunden
create table if not exists public.idlechurch_nutzung_sitzungen (
  tag date not null, version text not null, stufe integer not null, klasse_sek integer not null,
  anzahl bigint not null default 0, sek_summe double precision not null default 0,
  primary key (tag, version, stufe, klasse_sek)
);
-- Rate-Limit (gesamt, ohne Geräte-Bezug): Meldungen pro Minute
create table if not exists public.idlechurch_nutzung_takt (
  minute timestamptz primary key, anzahl integer not null default 0
);

alter table public.idlechurch_nutzung_summen enable row level security;
alter table public.idlechurch_nutzung_meilensteine enable row level security;
alter table public.idlechurch_nutzung_sitzungen enable row level security;
alter table public.idlechurch_nutzung_takt enable row level security;
revoke all on public.idlechurch_nutzung_summen, public.idlechurch_nutzung_meilensteine,
  public.idlechurch_nutzung_sitzungen, public.idlechurch_nutzung_takt from anon, authenticated;

create or replace function public.idlechurch_nutzung_melden(
  p_version text, p_stufe integer, p_summen jsonb, p_meilensteine jsonb, p_sitzungen jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_tag date := (now() at time zone 'Europe/Berlin')::date;
  v_min timestamptz := date_trunc('minute', now());
  v_anzahl integer;
  e jsonb;
  v_b double precision; v_a bigint; v_s double precision;
  v_akt double precision; v_echt double precision; v_segen double precision; v_karten bigint; v_platz integer;
begin
  -- Grundprüfung
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}$' then return json_build_object('fehler', 'wert'); end if;
  if p_stufe is null or p_stufe not in (0, 1, 2, 3, 5, 10, 20, 50) then return json_build_object('fehler', 'wert'); end if;
  p_summen := coalesce(p_summen, '[]'::jsonb); p_meilensteine := coalesce(p_meilensteine, '[]'::jsonb); p_sitzungen := coalesce(p_sitzungen, '[]'::jsonb);
  if jsonb_typeof(p_summen) <> 'array' or jsonb_typeof(p_meilensteine) <> 'array' or jsonb_typeof(p_sitzungen) <> 'array'
     or jsonb_array_length(p_summen) > 150 or jsonb_array_length(p_meilensteine) > 50 or jsonb_array_length(p_sitzungen) > 50
     or length(p_summen::text) + length(p_meilensteine::text) + length(p_sitzungen::text) > 40000 then
    return json_build_object('fehler', 'wert');
  end if;

  -- Alles prüfen, bevor etwas geschrieben wird (ungültig = ganze Meldung verworfen)
  for e in select * from jsonb_array_elements(p_summen) loop
    if jsonb_typeof(e) <> 'object' or jsonb_typeof(e->'b') <> 'number' or jsonb_typeof(e->'a') <> 'number'
       or coalesce(e->>'w', '') not in ('spenden', 'segen', 'karten') or coalesce(e->>'q', '') !~ '^[a-z0-9_]{1,24}$'
       or coalesce(e->>'r', '') not in ('1', '-1')
       or (e->>'b')::numeric <= 0 or (e->>'b')::numeric > 1e300
       or (e->>'a')::numeric < 1 or (e->>'a')::numeric > 1000000 then
      return json_build_object('fehler', 'wert');
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_meilensteine) loop
    if jsonb_typeof(e) <> 'object' or coalesce(e->>'art', '') not in ('bau', 'prestige') or coalesce(e->>'ziel', '') !~ '^[a-z0-9_-]{0,24}$'
       or jsonb_typeof(e->'platz') <> 'number' or jsonb_typeof(e->'aktiv') <> 'number' or jsonb_typeof(e->'echt') <> 'number'
       or jsonb_typeof(e->'segen') <> 'number' or jsonb_typeof(e->'karten') <> 'number'
       or (e->>'platz')::numeric not between 0 and 50 or (e->>'aktiv')::numeric not between 0 and 10000000
       or (e->>'echt')::numeric not between 0 and 100000000 or (e->>'segen')::numeric not between 0 and 1e300
       or (e->>'karten')::numeric not between 0 and 1000000 then
      return json_build_object('fehler', 'wert');
    end if;
  end loop;
  for e in select * from jsonb_array_elements(p_sitzungen) loop
    if jsonb_typeof(e) <> 'number' or e::text::numeric <= 0 or e::text::numeric > 86400 then return json_build_object('fehler', 'wert'); end if;
  end loop;

  -- Rate-Limit gesamt (Annahme Claude: 600 Meldungen pro Minute reichen weit); alte Zähler aufräumen
  insert into public.idlechurch_nutzung_takt as t (minute, anzahl) values (v_min, 1)
    on conflict (minute) do update set anzahl = t.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 600 then return json_build_object('fehler', 'zu_oft'); end if;
  if v_anzahl = 1 then delete from public.idlechurch_nutzung_takt where minute < now() - interval '1 day'; end if;

  for e in select * from jsonb_array_elements(p_summen) loop
    v_b := (e->>'b')::double precision; v_a := floor((e->>'a')::numeric)::bigint;
    insert into public.idlechurch_nutzung_summen as s (tag, version, stufe, waehrung, quelle, richtung, betrag, anzahl)
      values (v_tag, p_version, p_stufe, e->>'w', e->>'q', (e->>'r')::smallint, v_b, v_a)
      on conflict (tag, version, stufe, waehrung, quelle, richtung)
      do update set betrag = least(s.betrag + excluded.betrag, 1e307), anzahl = s.anzahl + excluded.anzahl;
  end loop;
  for e in select * from jsonb_array_elements(p_meilensteine) loop
    v_akt := (e->>'aktiv')::double precision; v_echt := (e->>'echt')::double precision;
    v_segen := (e->>'segen')::double precision; v_karten := floor((e->>'karten')::numeric)::bigint;
    v_platz := floor((e->>'platz')::numeric)::integer;
    insert into public.idlechurch_nutzung_meilensteine as m
      (tag, version, stufe, art, ziel, platz, zeit_klasse, anzahl, aktiv_sek_summe, echt_sek_summe, segen_summe, karten_summe)
      values (v_tag, p_version, p_stufe, e->>'art', e->>'ziel', v_platz,
        (select max(k) from unnest(array[0, 1, 2, 5, 10, 30, 60, 120, 300, 600, 1440]) k where k <= v_akt / 60),
        1, v_akt, v_echt, v_segen, v_karten)
      on conflict (tag, version, stufe, art, ziel, platz, zeit_klasse)
      do update set anzahl = m.anzahl + 1, aktiv_sek_summe = m.aktiv_sek_summe + excluded.aktiv_sek_summe,
        echt_sek_summe = m.echt_sek_summe + excluded.echt_sek_summe,
        segen_summe = least(m.segen_summe + excluded.segen_summe, 1e307), karten_summe = m.karten_summe + excluded.karten_summe;
  end loop;
  for e in select * from jsonb_array_elements(p_sitzungen) loop
    v_s := e::text::double precision;
    insert into public.idlechurch_nutzung_sitzungen as z (tag, version, stufe, klasse_sek, anzahl, sek_summe)
      values (v_tag, p_version, p_stufe,
        (select max(k) from unnest(array[0, 30, 60, 120, 300, 600, 1200, 1800, 3600, 7200]) k where k <= v_s), 1, v_s)
      on conflict (tag, version, stufe, klasse_sek)
      do update set anzahl = z.anzahl + 1, sek_summe = z.sek_summe + excluded.sek_summe;
  end loop;
  return json_build_object('ok', true);
exception when others then
  return json_build_object('fehler', 'wert'); -- z. B. falscher Typ in einem Feld: Meldung verwerfen, nichts geschrieben
end $function$;

revoke all on function public.idlechurch_nutzung_melden(text, integer, jsonb, jsonb, jsonb) from public;
grant execute on function public.idlechurch_nutzung_melden(text, integer, jsonb, jsonb, jsonb) to anon, authenticated;
