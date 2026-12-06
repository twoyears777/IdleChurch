-- 0.53.2 (Hotfix, Go Lukas 06.12.2026): Die Sterne-Grenze der Event-Rangliste war für die Rave Night zu niedrig
-- (10^(6 + 0,3 × h): nach 1 h 2 Mio., ein Dauerspieler mit Quests schafft laut Simulation 55 Mio.) – alle standen am Deckel.
-- Neu: 10^(9 + 0,5 × h) (überall mind. das 50-Fache über dem simulierten Dauerspieler). Rest unverändert.
create or replace function public.idlechurch_event_sterne_melden(p_token text, p_event text, p_sterne double precision)
 returns json
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); e public.idlechurch_events; r public.idlechurch_event_rangliste;
  v_h double precision; v_grenze double precision; v_sterne double precision;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into e from public.idlechurch_events where id = p_event;
  if e.id is null then return json_build_object('fehler', 'event'); end if;
  if e.start is not null and now() < e.start then return json_build_object('fehler', 'nochnicht'); end if;
  if now() >= e.rangliste_ende then return json_build_object('fehler', 'vorbei'); end if;
  if p_sterne is null or p_sterne < 0 or p_sterne = 'Infinity'::double precision or p_sterne <> p_sterne then return json_build_object('fehler', 'wert'); end if;
  select * into r from public.idlechurch_event_rangliste where event_id = p_event and konto_id = v_konto;
  v_h := greatest(extract(epoch from now() - coalesce(e.start, e.rangliste_ende - interval '30 days')) / 3600, 0);
  v_grenze := power(10::double precision, least(9 + 0.5 * v_h, 300));
  if r.konto_id is not null then
    v_grenze := least(v_grenze, greatest(r.sterne, 1e6) * power(10::double precision,
      least(2 + 0.3 * greatest(extract(epoch from now() - r.aktualisiert) / 3600, 0), 300)));
  end if;
  v_sterne := least(p_sterne, v_grenze);
  insert into public.idlechurch_event_rangliste (event_id, konto_id, sterne) values (p_event, v_konto, v_sterne)
    on conflict (event_id, konto_id) do update set sterne = greatest(public.idlechurch_event_rangliste.sterne, excluded.sterne), aktualisiert = now()
    where public.idlechurch_event_rangliste.aktualisiert < now() - interval '20 seconds';
  return json_build_object('ok', true);
end $function$;
