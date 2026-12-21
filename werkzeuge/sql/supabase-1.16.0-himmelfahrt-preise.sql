-- Idle Church 1.16.0 – Himmelfahrt: einmalige Segen-Preise für die Rangliste (Wunsch Lukas 21.12.2026).
-- Stichzeit 31.12.2026, 18:00 Uhr deutscher Zeit (= 17:00 UTC, pg_cron rechnet in UTC).
-- Platz 1: 867, Platz 2: 667, Platz 3: 567 (Lukas); Platz 4–5: 467, Platz 6–10: 367 (Vorschlag Claude, Go Lukas).
-- Dieselben Zahlen stehen für den Hinweis im Spiel in js/inhalte/himmelfahrt.js → belohnung.
-- Ausgezahlt wird als Geschenk-Meldung (idlechurch_meldungen.segen, ab 0.62.1) – im Spiel ist dafür nichts Neues nötig.
-- Gleichstand: gleicher Platz, gleicher Betrag (rank() wie in idlechurch_himmelfahrt_rangliste); ausgeschlossene Konten bekommen nichts.
-- Rein additiv; vor dem Push auf main ausführen (Migration „idlechurch_1_16_0_himmelfahrt_preise“).

-- Protokoll der Auszahlung (und Schutz vor doppeltem Lauf): je Konto höchstens eine Zeile
create table if not exists public.idlechurch_himmelfahrt_preise (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  platz integer not null,
  hoehe integer not null,
  segen integer not null,
  ausgezahlt timestamptz not null default now()
);
alter table public.idlechurch_himmelfahrt_preise enable row level security;
revoke all on public.idlechurch_himmelfahrt_preise from anon, authenticated;

create or replace function public.idlechurch_himmelfahrt_preise_auszahlen()
 returns integer language plpgsql security definer set search_path to ''
as $function$
declare v_anzahl integer := 0;
begin
  -- nur einmal: steht schon etwas im Protokoll, passiert nichts mehr
  if exists (select 1 from public.idlechurch_himmelfahrt_preise) then return 0; end if;
  with liste as (
    select h.konto_id, h.hoehe, rank() over (order by h.hoehe desc) as platz
    from public.idlechurch_himmelfahrt h join public.idlechurch_konten k on k.id = h.konto_id
    where h.hoehe > 0 and not k.aus_rangliste
  ), preise as (
    select konto_id, hoehe, platz::integer as platz,
      case when platz = 1 then 867 when platz = 2 then 667 when platz = 3 then 567
           when platz <= 5 then 467 else 367 end as segen
    from liste where platz <= 10
  ), protokoll as (
    insert into public.idlechurch_himmelfahrt_preise (konto_id, platz, hoehe, segen)
    select konto_id, platz, hoehe, segen from preise returning konto_id, platz, segen
  ), meldungen as (
    insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, segen)
    select konto_id, 'Himmelfahrt', 'Du bist auf Platz ' || platz || ' gelandet. Stark geflogen!', 'OK', segen from protokoll
    returning 1
  )
  select count(*) into v_anzahl from meldungen;
  return v_anzahl;
end $function$;
revoke all on function public.idlechurch_himmelfahrt_preise_auszahlen() from public, anon, authenticated;

-- Zeitauftrag: 31.12., 17:00 UTC. Läuft danach jedes Jahr wieder an, zahlt aber wegen des Protokolls nie doppelt;
-- nach der Auszahlung entfernen: select cron.unschedule('himmelfahrt-preise');
select cron.schedule('himmelfahrt-preise', '0 17 31 12 *', $$select public.idlechurch_himmelfahrt_preise_auszahlen()$$);
