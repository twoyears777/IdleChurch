-- Idle Church 0.79.0 – Schalter auf dem Server (Wunsch Lukas 10.12.2026: Funktionen im Notfall in Sekunden abschalten).
-- Tabelle nur über die Lese-Funktion erreichbar (RLS an, keine Policies). Ändern nur im Supabase-Dashboard bzw. per SQL:
--   update public.idlechurch_schalter set an = false, geaendert = now() where name = 'nachtvoegel';
-- Fehlt ein Name in der Tabelle, gilt im Spiel die Voreinstellung aus js/inhalte/schalter.js. Events: 'event:<id>'.
-- Rein additiv; kann vor dem Push auf main ausgeführt werden (ältere Versionen fragen die Funktion nicht ab).
create table if not exists public.idlechurch_schalter (
  name text primary key check (length(name) between 1 and 80),
  an boolean not null default true,
  notiz text not null default '',
  geaendert timestamptz not null default now()
);
alter table public.idlechurch_schalter enable row level security;
revoke all on table public.idlechurch_schalter from anon, authenticated;

create or replace function public.idlechurch_schalter_lesen()
 returns json language sql stable security definer set search_path to ''
as $function$
  select coalesce(json_object_agg(name, an), '{}'::json) from public.idlechurch_schalter;
$function$;
revoke all on function public.idlechurch_schalter_lesen() from public;
grant execute on function public.idlechurch_schalter_lesen() to anon, authenticated;

insert into public.idlechurch_schalter (name, an, notiz) values
  ('nachtvoegel', true, 'Nachtaktive Vögel (0.78.0)'),
  ('daemmerungsvoegel', true, 'Dämmerungsaktive Vögel (0.78.0)'),
  ('partyvoegel', true, 'Party-Gäste auf Kurz-Event-Maps (0.72.0)'),
  ('neuigkeiten', true, 'Fenster Neuigkeiten'),
  ('gespraech', true, 'Sprechende Charaktere (0.73.0)'),
  ('event:weihnachten-2026', true, 'Event Weihnachten 2026'),
  ('event:rave-2026', true, 'Event Rave Night 2026'),
  ('event:eisdisco-2026', true, 'Event Eisdisco 2026')
on conflict (name) do nothing;
