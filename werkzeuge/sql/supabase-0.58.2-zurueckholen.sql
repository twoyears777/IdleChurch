-- 0.58.2 (Wunsch Lukas 07.12.2026, „Truhen-Trick“): Sicherungen zurückholen höchstens 1× in 24 Stunden.
-- Ausnahme: Die Sicherung hat mehr Prestige als der jetzige Stand im Konto (zum Retten eines verlorenen Spielstands).
-- Neuer Fehler-Code 'einmal_am_tag' (Text: TEXTE.konto.meldungen.einmal_am_tag). Sonst wie 0.56.0.
create or replace function public.idlechurch_sicherung_zurueckholen(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_stand jsonb; v_alt jsonb; v_alt_zeit bigint;
  v_jetzt bigint := (extract(epoch from now()) * 1000)::bigint; v_prestige integer;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select s.spielstand into v_stand from public.idlechurch_spielstand_sicherungen s where s.id = p_id and s.konto_id = v_konto;
  if v_stand is null or jsonb_typeof(v_stand) <> 'object' then return json_build_object('fehler', 'keine_sicherung'); end if;
  if (select count(*) from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      and erstellt > now() - interval '1 hour') >= 5 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  select spielstand, stand_zeit into v_alt, v_alt_zeit from public.idlechurch_konten where id = v_konto for update;
  -- ab 0.58.2: 1× in 24 h, außer die Sicherung hat mehr Prestige als der jetzige Stand
  if exists (select 1 from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      and erstellt > now() - interval '24 hours')
    and coalesce(public.idlechurch_zahl(v_stand #> '{dauerhaft,prestige}'), 0)
      <= coalesce(public.idlechurch_zahl(v_alt #> '{dauerhaft,prestige}'), 0) then
    return json_build_object('fehler', 'einmal_am_tag');
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) = 'object' then
    insert into public.idlechurch_spielstand_sicherungen (konto_id, spielstand, stand_zeit, grund)
      values (v_konto, v_alt, v_alt_zeit, 'vor_zurueckholen');
    delete from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen' and id not in (
      select id from public.idlechurch_spielstand_sicherungen where konto_id = v_konto and grund = 'vor_zurueckholen'
      order by erstellt desc, id desc limit 5);
  end if;
  v_prestige := least(greatest(coalesce(floor(public.idlechurch_zahl(v_stand #> '{dauerhaft,prestige}')), 0), 0),
    floor(2 * greatest(extract(epoch from now() - timestamptz '2026-11-28 00:00:00+01') / 3600, 0)), 1000000)::integer;
  update public.idlechurch_konten set spielstand = v_stand, stand_zeit = v_jetzt, prestige = v_prestige, aktualisiert = now(),
    prestige_anker = v_prestige, prestige_anker_zeit = now()
    where id = v_konto;
  return json_build_object('ok', true, 'spielstand', v_stand, 'stand_zeit', v_jetzt);
end $function$;
