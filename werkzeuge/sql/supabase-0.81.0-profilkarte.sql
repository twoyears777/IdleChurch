-- Idle Church 0.81.0 (Wunsch Lukas 10.12.2026): Profil-Karte gestalten.
-- idlechurch_profil liefert zusätzlich 'profilKarte' (Hintergrund, Lieblingskarten, Lieblingsvogel) aus dem gespeicherten
-- Spielstand (dauerhaft.profilKarte) – nur wenn es ein Objekt ist und höchstens 1000 Zeichen hat, sonst null.
-- Das Spiel prüft alles nach (js/logik/profilkarte.js → profilKartePruefen, nur bekannte Werte und eigene Karten/Vögel).
-- Abwärtskompatibel: ältere Spiel-Versionen ignorieren das neue Feld. Sonst unverändert wie 0.64.0. Vor dem Release einspielen.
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
    ),
    -- ab 0.64.0: Vogelbuch im Profil – nur die entdeckten Arten (Texte, höchstens 100) und ihre Fund-Zeitpunkte
    'voegel', (
      select coalesce(jsonb_agg(v.value), '[]'::jsonb) from (
        select x.value from jsonb_array_elements(case when jsonb_typeof(r.spielstand #> '{dauerhaft,voegel}') = 'array' then r.spielstand #> '{dauerhaft,voegel}' else '[]'::jsonb end) x
        where jsonb_typeof(x.value) = 'string' and length(x.value #>> '{}') <= 40 limit 100
      ) v
    ),
    'voegelDatum', (
      select coalesce(jsonb_object_agg(d.key, d.value), '{}'::jsonb) from (
        select e.key, e.value from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,voegelDatum}') = 'object' then r.spielstand #> '{dauerhaft,voegelDatum}' else '{}'::jsonb end) e
        where jsonb_typeof(e.value) = 'number' and length(e.key) <= 40 limit 100
      ) d
    ),
    -- ab 0.81.0: Profil-Karte gestalten
    'profilKarte', (
      case when jsonb_typeof(r.spielstand #> '{dauerhaft,profilKarte}') = 'object'
        and length((r.spielstand #> '{dauerhaft,profilKarte}')::text) <= 1000
      then r.spielstand #> '{dauerhaft,profilKarte}' else null end
    )
  )
  from r where lower(r.benutzername) = lower(btrim(coalesce(p_name, ''))) limit 1;
$function$;
