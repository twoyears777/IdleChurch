-- Idle Church 0.52.1 (Hotfix, Meldung Till67 06.12.2026): Server-Sicherungen der Spielstände.
-- Vor dem Überschreiben wird der alte Stand in idlechurch_spielstand_sicherungen kopiert, wenn
--   (a) das Prestige im neuen Stand niedriger ist (Prestige sinkt im Spiel nie → fast immer ein Fehler),
--   (b) erzwungen hochgeladen wird (Login, Auswahl „welcher Spielstand?“), oder
--   (c) die letzte Sicherung dieses Kontos älter als 6 Stunden ist.
-- Je Konto bleiben die 10 neuesten. Nur für Lukas (SQL-Editor), Spieler kommen nicht dran (RLS ohne Regeln).
-- Zurückholen (Lukas, SQL-Editor):
--   select id, erstellt, grund, spielstand->'dauerhaft'->>'prestige' as prestige from public.idlechurch_spielstand_sicherungen
--     where konto_id = (select id from public.idlechurch_konten where lower(benutzername) = lower('NAME')) order by erstellt desc;
--   update public.idlechurch_konten set spielstand = (select spielstand from public.idlechurch_spielstand_sicherungen where id = ID),
--     stand_zeit = (extract(epoch from now()) * 1000)::bigint where lower(benutzername) = lower('NAME');

create table if not exists public.idlechurch_spielstand_sicherungen (
  id bigint generated always as identity primary key,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  spielstand jsonb not null,
  stand_zeit bigint,
  grund text not null,
  erstellt timestamptz not null default now()
);
create index if not exists idlechurch_spielstand_sicherungen_konto on public.idlechurch_spielstand_sicherungen (konto_id, erstellt desc);
alter table public.idlechurch_spielstand_sicherungen enable row level security;
revoke all on public.idlechurch_spielstand_sicherungen from anon, authenticated;

-- Zahl aus jsonb (nur echte Zahlen, sonst null) – ab 0.52.1
CREATE OR REPLACE FUNCTION public.idlechurch_zahl(p jsonb) RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO '' AS
$$ select case when jsonb_typeof(p) = 'number' then (p #>> '{}')::numeric else null end $$;
revoke all on function public.idlechurch_zahl(jsonb) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.idlechurch_spielstand_speichern(p_token text, p_spielstand jsonb, p_zeit bigint, p_basis bigint, p_erzwingen boolean DEFAULT false)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_alt bigint; v_p jsonb; v_prestige integer := 0;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_zeit bigint;
  v_alt_prestige integer; v_alt_akt timestamptz; v_grenze numeric; v_anker integer; v_anker_zeit timestamptz;
  v_alt_stand jsonb; v_grund text; -- ab 0.52.1: Sicherung
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_spielstand is null or jsonb_typeof(p_spielstand) <> 'object'
    or jsonb_typeof(p_spielstand -> 'lauf') <> 'object' or jsonb_typeof(p_spielstand -> 'dauerhaft') <> 'object'
    or p_zeit is null or p_zeit <= 0 then
    return json_build_object('fehler', 'ungueltig');
  end if;
  if octet_length(p_spielstand::text) > 50000 then return json_build_object('fehler', 'zu_gross'); end if; -- ab 0.36.0 (S5)
  v_zeit := case when p_zeit > v_jetzt + 86400000 then v_jetzt else p_zeit end;
  select stand_zeit, prestige, aktualisiert, prestige_anker, prestige_anker_zeit, spielstand
    into v_alt, v_alt_prestige, v_alt_akt, v_anker, v_anker_zeit, v_alt_stand
    from public.idlechurch_konten where id = v_konto for update;
  if v_alt > coalesce(p_basis, 0) and not coalesce(p_erzwingen, false) then
    return json_build_object('fehler', 'konflikt', 'stand_zeit', v_alt);
  end if;
  -- ab 0.52.1 (Hotfix, Meldung Till67): alten Stand sichern (Gründe siehe Kopf der Datei), je Konto 10 behalten
  if v_alt_stand is not null and jsonb_typeof(v_alt_stand) = 'object' then
    v_grund := case
      when coalesce(public.idlechurch_zahl(v_alt_stand #> '{dauerhaft,prestige}'), 0)
         > coalesce(public.idlechurch_zahl(p_spielstand #> '{dauerhaft,prestige}'), 0) then 'weniger_prestige'
      when coalesce(p_erzwingen, false) then 'erzwungen'
      when not exists (select 1 from public.idlechurch_spielstand_sicherungen s
        where s.konto_id = v_konto and s.erstellt > now() - interval '6 hours') then 'regelmaessig'
      else null end;
    if v_grund is not null then
      insert into public.idlechurch_spielstand_sicherungen (konto_id, spielstand, stand_zeit, grund)
        values (v_konto, v_alt_stand, v_alt, v_grund);
      delete from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and id in (
        select id from public.idlechurch_spielstand_sicherungen where konto_id = v_konto order by erstellt desc, id desc offset 10);
    end if;
  end if;
  v_p := p_spielstand -> 'dauerhaft' -> 'prestige';
  if jsonb_typeof(v_p) = 'number' then v_prestige := least(greatest(floor((v_p #>> '{}')::numeric), 0), 1000000)::integer; end if;
  -- ab 0.36.0 (S3): Ranglisten-Prestige je Stunden-Fenster höchstens +2 gegenüber dem Stand zu Fensterbeginn (Anker),
  -- nach längerer Pause zusätzlich 2 je Stunde seit dem letzten Speichern; insgesamt höchstens 2 je Stunde seit dem
  -- Spielstart (28.11.2026). Wird nur gedeckelt (Speichern klappt immer), niedriger darf es immer werden.
  -- Review 0.36.0: vorher galt das +2 je Aufruf → per Skript in Sekunden umgehbar.
  if v_anker_zeit is null or v_anker_zeit < now() - interval '1 hour' then
    v_anker := coalesce(v_alt_prestige, 0); v_anker_zeit := now();
  end if;
  v_grenze := least(
    v_anker + 2 + 2 * greatest(extract(epoch from v_anker_zeit - coalesce(v_alt_akt, v_anker_zeit)) / 3600, 0),
    2 * greatest(extract(epoch from now() - timestamptz '2026-11-28 00:00:00+01') / 3600, 0));
  v_prestige := least(v_prestige, greatest(floor(v_grenze), coalesce(v_alt_prestige, 0), 0))::integer; -- nie unter den schon erlaubten Stand deckeln
  update public.idlechurch_konten set spielstand = p_spielstand, stand_zeit = v_zeit, prestige = v_prestige, aktualisiert = now(),
    prestige_anker = v_anker, prestige_anker_zeit = v_anker_zeit
    where id = v_konto;
  return json_build_object('ok', true, 'stand_zeit', v_zeit);
end $function$;

