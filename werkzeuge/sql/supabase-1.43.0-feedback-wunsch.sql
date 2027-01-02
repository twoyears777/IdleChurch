-- Hotfix 02.01.2027: „Wunsch“ im Feedback kam seit 1.22.0 nicht mehr an (404).
-- Das Spiel schickt p_geraet nur bei Bugs mit; die alte Funktion mit 4 Werten wurde in 1.22.0 gelöscht.
-- Darum ist p_geraet jetzt freiwillig (default ''). Rest unverändert, Rechte bleiben bei create or replace erhalten.
create or replace function public.idlechurch_feedback_senden(p_token text, p_art text, p_text text, p_version text, p_geraet text default '')
returns json language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_text text := btrim(coalesce(p_text, '')); v_ip text := public.idlechurch_ip_hash();
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_art is null or p_art not in ('bug', 'wunsch') then return json_build_object('fehler', 'art'); end if;
  if char_length(v_text) < 1 or char_length(v_text) > 500 then return json_build_object('fehler', 'text'); end if;
  if (select count(*) from public.idlechurch_feedback where konto_id = v_konto and erstellt > now() - interval '1 hour') >= 5 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  if v_ip <> 'unbekannt' and (select count(*) from public.idlechurch_ip_log where art = 'feedback' and ip = v_ip and zeit > now() - interval '1 hour') >= 10 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_feedback (konto_id, art, text, version, geraet)
    values (v_konto, p_art, v_text, left(coalesce(p_version, ''), 20),
      case when p_art = 'bug' then left(coalesce(p_geraet, ''), 300) else '' end);
  insert into public.idlechurch_ip_log (art, ip) values ('feedback', v_ip);
  return json_build_object('ok', true);
end $function$;
notify pgrst, 'reload schema';
