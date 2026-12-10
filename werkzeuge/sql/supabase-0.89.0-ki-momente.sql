-- Idle Church 0.89.0 – KI-Sprechblasen halb so oft (Wunsch Lukas 10.12.2026): höchstens 5 große Momente je Konto und Tag
-- (vorher 10). Sonst unverändert gegenüber supabase-0.73.0-sprueche.sql. Vor dem Release einspielen.
create or replace function public.idlechurch_ki_erlauben(p_token text, p_art text)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare
  v_konto uuid;
  v_tag date := (now() at time zone 'utc')::date;
  v_zeile public.idlechurch_ki_tage;
  v_kosten bigint;
  c_budget constant bigint := 2000000;  -- 2 $ pro Tag (Lukas)
  c_pakete constant int := 1;
  c_momente constant int := 5;          -- 0.89.0: 5 statt 10 (Wunsch Lukas: halb so oft)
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

revoke all on function public.idlechurch_ki_erlauben(text, text) from public, anon, authenticated;
grant execute on function public.idlechurch_ki_erlauben(text, text) to service_role;
