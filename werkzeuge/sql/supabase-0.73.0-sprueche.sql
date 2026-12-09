-- Idle Church 0.73.0 – Sprechende Charaktere (KI-Sprechblasen), Wunsch Lukas 09.12.2026
-- Projekt „manna“. Nur die Edge Function `idlechurch-sprueche` (service_role) ruft diese Funktionen auf.
--  - idlechurch_ki_tage: Zähler je Konto und Tag (Pakete, große Momente)
--  - idlechurch_ki_budget: Kosten je Tag in Mikro-Dollar (Gesamtgrenze, Entscheidung Lukas: 2 $/Tag)
--  - idlechurch_ki_erlauben(p_token, p_art): nur eingeloggt, Grenzen je Konto + Tagesbudget → { ok } | { fehler }
--  - idlechurch_ki_kosten(p_mikro): Kosten einer Anfrage aufs Tagesbudget buchen
-- Grenzen (Vorschlag Claude): 1 Paket + 10 große Momente je Konto und Tag (UTC).

create table if not exists public.idlechurch_ki_tage (
  konto_id uuid not null,
  tag date not null default (now() at time zone 'utc')::date,
  pakete int not null default 0,
  momente int not null default 0,
  primary key (konto_id, tag)
);
alter table public.idlechurch_ki_tage enable row level security;

create table if not exists public.idlechurch_ki_budget (
  tag date primary key,
  kosten_mikro bigint not null default 0,
  anfragen int not null default 0
);
alter table public.idlechurch_ki_budget enable row level security;

create or replace function public.idlechurch_ki_erlauben(p_token text, p_art text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare
  v_konto uuid;
  v_tag date := (now() at time zone 'utc')::date;
  v_zeile public.idlechurch_ki_tage;
  v_kosten bigint;
  c_budget constant bigint := 2000000;  -- 2 $ pro Tag (Lukas)
  c_pakete constant int := 1;
  c_momente constant int := 10;
begin
  if p_art not in ('paket', 'moment') then return jsonb_build_object('fehler', 'art'); end if;
  v_konto := public.idlechurch_konto_von(p_token);
  if v_konto is null then return jsonb_build_object('fehler', 'login'); end if;
  select kosten_mikro into v_kosten from public.idlechurch_ki_budget where tag = v_tag;
  if coalesce(v_kosten, 0) >= c_budget then return jsonb_build_object('fehler', 'budget'); end if;
  insert into public.idlechurch_ki_tage (konto_id, tag) values (v_konto, v_tag) on conflict do nothing;
  select * into v_zeile from public.idlechurch_ki_tage where konto_id = v_konto and tag = v_tag for update;
  if p_art = 'paket' then
    if v_zeile.pakete >= c_pakete then return jsonb_build_object('fehler', 'grenze'); end if;
    update public.idlechurch_ki_tage set pakete = pakete + 1 where konto_id = v_konto and tag = v_tag;
  else
    if v_zeile.momente >= c_momente then return jsonb_build_object('fehler', 'grenze'); end if;
    update public.idlechurch_ki_tage set momente = momente + 1 where konto_id = v_konto and tag = v_tag;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.idlechurch_ki_kosten(p_mikro int)
returns void language plpgsql security definer set search_path to '' as $$
declare v_tag date := (now() at time zone 'utc')::date;
begin
  insert into public.idlechurch_ki_budget (tag, kosten_mikro, anfragen) values (v_tag, greatest(p_mikro, 0), 1)
    on conflict (tag) do update set kosten_mikro = public.idlechurch_ki_budget.kosten_mikro + greatest(p_mikro, 0),
      anfragen = public.idlechurch_ki_budget.anfragen + 1;
  delete from public.idlechurch_ki_tage where tag < v_tag - 7; -- alte Zähler aufräumen
end $$;

revoke all on function public.idlechurch_ki_erlauben(text, text) from public, anon, authenticated;
revoke all on function public.idlechurch_ki_kosten(int) from public, anon, authenticated;
grant execute on function public.idlechurch_ki_erlauben(text, text) to service_role;
grant execute on function public.idlechurch_ki_kosten(int) to service_role;

-- Kosten ansehen: select * from public.idlechurch_ki_budget order by tag desc limit 14;
