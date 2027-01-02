-- Idle Church 1.44.0 – Salomos Tempel: einmalige Segen-Preise der Rangliste (Wunsch Lukas 02.01.2027: „Belohnung in ein paar Tagen“).
-- Stichzeit 06.01.2027, 18:00 deutscher Zeit (= 17:00 UTC). Dieselben Zahlen wie js/inhalte/tempel.js → belohnung.
-- Gleichstand: gleicher Platz, gleicher Betrag; ausgeschlossene Konten bekommen nichts. Migration „idlechurch_1_44_0_tempel_preise“.
create table if not exists public.idlechurch_tempel_preise (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  platz integer not null,
  punkte integer not null,
  segen integer not null,
  ausgezahlt timestamptz not null default now()
);
alter table public.idlechurch_tempel_preise enable row level security;
revoke all on public.idlechurch_tempel_preise from anon, authenticated;

create or replace function public.idlechurch_tempel_preise_auszahlen()
 returns integer language plpgsql security definer set search_path to ''
as $function$
declare v_anzahl integer := 0;
begin
  if now() < timestamptz '2027-01-06 18:00:00+01' then return 0; end if;
  if exists (select 1 from public.idlechurch_tempel_preise) then return 0; end if; -- nur einmal
  with liste as (
    select t.konto_id, t.punkte, rank() over (order by t.punkte desc) as platz
    from public.idlechurch_tempel t join public.idlechurch_konten k on k.id = t.konto_id
    where t.punkte > 0 and not k.aus_rangliste
  ), preise as (
    select konto_id, punkte, platz::integer as platz,
      case when platz = 1 then 867 when platz = 2 then 667 when platz = 3 then 567
           when platz <= 5 then 467 else 367 end as segen
    from liste where platz <= 10
  ), protokoll as (
    insert into public.idlechurch_tempel_preise (konto_id, platz, punkte, segen)
    select konto_id, platz, punkte, segen from preise returning konto_id, platz, segen
  ), meldungen as (
    insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, segen)
    select konto_id, 'Salomos Tempel', 'Du bist auf Platz ' || platz || ' gelandet. Stark gebaut!', 'OK', segen from protokoll
    returning 1
  )
  select count(*) into v_anzahl from meldungen;
  return v_anzahl;
end $function$;
revoke all on function public.idlechurch_tempel_preise_auszahlen() from public, anon, authenticated;

-- nach der Auszahlung entfernen: select cron.unschedule('tempel-preise');
select cron.schedule('tempel-preise', '0 17 6 1 *', $$select public.idlechurch_tempel_preise_auszahlen()$$);
