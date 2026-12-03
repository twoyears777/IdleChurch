-- Idle Church 0.23.0 – Prestige-Zeiten (fürs Balancing). Bereits angewendet am 01.12.2026, additiv
-- (Supabase-Projekt „manna“, apply_migration „idlechurch_0230_prestige_zeiten“). Die Live-App ruft das nicht auf.
-- Nur über die Funktion erreichbar (RLS an, keine Policies), Eingaben begrenzt, max. 1 Eintrag pro Kennung und Minute.

create table if not exists public.idlechurch_prestige_zeiten (
  id bigint generated always as identity primary key,
  kennung text not null,
  name text not null,
  prestige_nr integer not null,
  echtzeit_h numeric(8,2) not null,
  aktiv_h numeric(8,2) not null,
  version text not null,
  erstellt timestamptz not null default now()
);
alter table public.idlechurch_prestige_zeiten enable row level security;
revoke all on public.idlechurch_prestige_zeiten from anon, authenticated;
create index if not exists idlechurch_prestige_zeiten_kennung_idx on public.idlechurch_prestige_zeiten (kennung, erstellt desc);

create or replace function public.idlechurch_prestige_zeit_melden(
  p_kennung text, p_name text, p_prestige integer, p_echtzeit_h numeric, p_aktiv_h numeric, p_version text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_name text := left(btrim(coalesce(p_name, '')), 24); v_kennung text := btrim(coalesce(p_kennung, ''));
begin
  if v_kennung !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return json_build_object('fehler', 'kennung'); end if;
  if p_prestige is null or p_prestige < 1 or p_prestige > 100000 then return json_build_object('fehler', 'wert'); end if;
  if p_echtzeit_h is null or p_echtzeit_h < 0 or p_echtzeit_h > 10000 then return json_build_object('fehler', 'wert'); end if;
  if p_aktiv_h is null or p_aktiv_h < 0 or p_aktiv_h > 10000 then return json_build_object('fehler', 'wert'); end if;
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-[0-9]{1,3})?$' then return json_build_object('fehler', 'wert'); end if;
  if v_name = '' then v_name := 'anonym #' || left(replace(v_kennung, '-', ''), 4); end if;
  if exists (select 1 from public.idlechurch_prestige_zeiten where kennung = v_kennung and erstellt > now() - interval '1 minute') then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_prestige_zeiten (kennung, name, prestige_nr, echtzeit_h, aktiv_h, version)
    values (v_kennung, v_name, p_prestige, p_echtzeit_h, p_aktiv_h, p_version);
  return json_build_object('ok', true);
end $function$;

revoke all on function public.idlechurch_prestige_zeit_melden(text, text, integer, numeric, numeric, text) from public;
grant execute on function public.idlechurch_prestige_zeit_melden(text, text, integer, numeric, numeric, text) to anon, authenticated;
