-- Idle Church 0.52.4 (Wunsch Lukas 06.12.2026): Schmuck-Abzeichen auf der Profil-Karte, das Lukas einzelnen Konten schenkt.
-- Spalte idlechurch_konten.abzeichen (z. B. '67'); idlechurch_profil liefert sie mit. Das Spiel zeigt nur bekannte
-- Abzeichen (js/logik/spielerprofil.js → PROFIL_ABZEICHEN). Vergeben (SQL-Editor):
--   update public.idlechurch_konten set abzeichen = '67' where lower(benutzername) = lower('NAME');
alter table public.idlechurch_konten add column if not exists abzeichen text;

CREATE OR REPLACE FUNCTION public.idlechurch_profil(p_name text)
 RETURNS json
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with r as (
    select k.benutzername, k.prestige, k.spielstand, k.abzeichen, rank() over (order by k.prestige desc) as platz
    from public.idlechurch_konten k where k.spielstand is not null and not k.aus_rangliste
  )
  select json_build_object(
    'name', r.benutzername, 'prestige', r.prestige, 'platz', r.platz, 'abzeichen', r.abzeichen,
    'stufen', (
      select coalesce(sum(case when jsonb_typeof(e.value -> 'stufe') = 'number' then (e.value ->> 'stufe')::numeric else 0 end), 0)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{lauf,ministries}') = 'object' then r.spielstand #> '{lauf,ministries}' else '{}'::jsonb end) e
    ),
    'ministries', (
      select coalesce(jsonb_object_agg(e.key, e.value -> 'level'), '{}'::jsonb)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,karten}') = 'object' then r.spielstand #> '{dauerhaft,karten}' else '{}'::jsonb end) e
      where e.value ->> 'frei' = 'true' and jsonb_typeof(e.value -> 'level') = 'number'
    ),
    'charaktere', (
      select coalesce(jsonb_object_agg(e.key, e.value -> 'level'), '{}'::jsonb)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,mitarbeiter}') = 'object' then r.spielstand #> '{dauerhaft,mitarbeiter}' else '{}'::jsonb end) e
      where jsonb_typeof(e.value -> 'level') = 'number'
    )
  )
  from r where lower(r.benutzername) = lower(btrim(coalesce(p_name, ''))) limit 1;
$function$;
