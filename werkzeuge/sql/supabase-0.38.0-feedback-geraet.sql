-- Idle Church 0.38.0 – Feedback mit Geräte-Infos bei Bugs (Wunsch Lukas, 04.12.2026). Rein additiv:
-- (IP-Grenze wie in der 4-Werte-Fassung seit 0.36.0) neue Spalte geraet + zweite RPC mit 5 Werten. Die Live-App 0.37.x ruft weiter die alte mit 4 Werten auf.
-- Von wem ein Feedback kommt, steht schon seit 0.23.0 in konto_id (→ idlechurch_konten.benutzername).
alter table public.idlechurch_feedback add column if not exists geraet text not null default ''
  check (char_length(geraet) <= 300);

create or replace function public.idlechurch_feedback_senden(p_token text, p_art text, p_text text, p_version text, p_geraet text)
 returns json language plpgsql security definer set search_path to ''
as $function$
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
revoke all on function public.idlechurch_feedback_senden(text, text, text, text, text) from public;
grant execute on function public.idlechurch_feedback_senden(text, text, text, text, text) to anon, authenticated;
