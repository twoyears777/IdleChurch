-- 1.20.0 (21.12.2026, Go Lukas „ja beides bauen“): Absturz-Melder ohne Doppelmeldungen.
-- Anlass: Meldungen #10/#11 (1.18.0) waren derselbe Absturz – der Client löscht eine Meldung erst aus dem Puffer, wenn die
-- Antwort da ist. Geht die App direkt nach dem Abschicken in den Hintergrund (oder läuft die Anfrage ins Zeitlimit), ist die
-- Zeile schon gespeichert, steht aber noch im Puffer und geht beim nächsten Start nochmal raus.
-- Neu: ein Absturz mit exakt gleichem Inhalt (Version, Gerät, Ansicht, Verlauf, Last-Hinweis, Laufzeit) wird innerhalb von
-- 24 h nicht nochmal angelegt (Antwort trotzdem „ok“, damit der Client den Puffer leert). Rest wie supabase-1.17.0-fehler.sql.

create or replace function public.idlechurch_fehler_melden(
  p_art text, p_version text, p_geraet text, p_ansicht text, p_verlauf text,
  p_meldung text, p_quelle text, p_stapel text, p_laufzeit_sek integer, p_anzahl integer)
returns json language plpgsql security definer set search_path to '' as $function$
declare v_min timestamptz := date_trunc('minute', now()); v_anzahl integer;
  v_laufzeit integer := greatest(0, least(coalesce(p_laufzeit_sek, 0), 10000000));
begin
  if p_art is null or p_art not in ('absturz', 'fehler', 'haenger') then return json_build_object('fehler', 'wert'); end if;
  if p_version is null or p_version !~ '^[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}(-[0-9]{1,3})?$' then return json_build_object('fehler', 'wert'); end if;
  -- Rate-Limit gesamt: höchstens 120 Meldungen pro Minute (Schutz der Tabelle, keine Geräte-Zuordnung)
  insert into public.idlechurch_fehler_takt (minute, anzahl) values (v_min, 1)
    on conflict (minute) do update set anzahl = public.idlechurch_fehler_takt.anzahl + 1 returning anzahl into v_anzahl;
  if v_anzahl > 120 then return json_build_object('fehler', 'takt'); end if;
  delete from public.idlechurch_fehler_takt where minute < v_min - interval '10 minutes';
  -- ab 1.20.0: derselbe Absturz kommt nicht doppelt rein
  if p_art = 'absturz' and exists (
    select 1 from public.idlechurch_fehler f
    where f.art = 'absturz' and f.zeit > now() - interval '24 hours' and f.version = p_version
      and f.geraet = left(coalesce(p_geraet, ''), 300) and f.ansicht = left(coalesce(p_ansicht, ''), 80)
      and f.verlauf = left(coalesce(p_verlauf, ''), 400) and f.meldung = left(coalesce(p_meldung, ''), 400)
      and f.laufzeit_sek = v_laufzeit) then
    return json_build_object('ok', true, 'doppelt', true);
  end if;
  insert into public.idlechurch_fehler (art, version, geraet, ansicht, verlauf, meldung, quelle, stapel, laufzeit_sek, anzahl)
  values (p_art, p_version, left(coalesce(p_geraet, ''), 300), left(coalesce(p_ansicht, ''), 80), left(coalesce(p_verlauf, ''), 400),
    left(coalesce(p_meldung, ''), 400), left(coalesce(p_quelle, ''), 200), left(coalesce(p_stapel, ''), 1500),
    v_laufzeit, greatest(1, least(coalesce(p_anzahl, 1), 1000)));
  delete from public.idlechurch_fehler where zeit < now() - interval '30 days';
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_fehler_melden(text, text, text, text, text, text, text, text, integer, integer) from public;
grant execute on function public.idlechurch_fehler_melden(text, text, text, text, text, text, text, text, integer, integer) to anon, authenticated;

-- einmalig: die doppelte Zeile von 17:06 (gleicher Inhalt wie #10)
delete from public.idlechurch_fehler where id = 11;
