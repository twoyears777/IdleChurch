-- 1.5.5 (Wunsch Lukas 16.12.2026): Tempo-Sperre für alle Konten.
-- idlechurch_spielstand_speichern lehnt einen Stand ab, dessen Prestige schneller gestiegen ist als 1 je 20 Minuten:
-- erlaubt = Prestige im Konto + 2 (Puffer) + 3 je Stunde seit dem letzten angenommenen Speichern. Antwort: fehler 'zu_schnell'.
-- Grenze aus der Simulation (16.12.2026): schnellste ehrliche Runde 16,6 min (alles Lv. 30, Jesus-Wunder, einmal je 8,5 h),
-- dauerhaft 45 min. Konten ohne Stand (erstes Hochladen) sind ausgenommen. Die Admin-Sperre ('gesperrt') bleibt davor.
-- Die App (ab 1.5.5) holt bei 'zu_schnell' den Stand aus dem Konto; ältere Apps versuchen es mit Wartezeit erneut.
-- Der Block wird in die bestehende Funktion eingesetzt (kein Abtippen der ganzen Funktion).
do $$
declare d text;
  anker text := E'  if v_alt_stand is not null and jsonb_typeof(v_alt_stand) = ''object'' then\n    v_grund := case';
  neu text := E'  -- ab 1.5.5: Tempo-Sperre für alle (1 Prestige je 20 min + 2 Puffer, gemessen am Stand im Konto)\n'
    || E'  if v_alt_stand is not null and jsonb_typeof(v_alt_stand) = ''object'' and v_alt_akt is not null\n'
    || E'    and coalesce(public.idlechurch_zahl(p_spielstand #> ''{dauerhaft,prestige}''), 0)\n'
    || E'      > coalesce(public.idlechurch_zahl(v_alt_stand #> ''{dauerhaft,prestige}''), 0) + 2\n'
    || E'        + 3 * greatest(extract(epoch from now() - v_alt_akt) / 3600, 0) then\n'
    || E'    return json_build_object(''fehler'', ''zu_schnell'', ''stand_zeit'', v_alt);\n'
    || E'  end if;\n';
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p where p.proname = 'idlechurch_spielstand_speichern' and p.pronamespace = 'public'::regnamespace;
  if position('zu_schnell' in d) > 0 then return; end if; -- schon eingespielt
  if position(anker in d) = 0 then raise exception 'Stelle nicht gefunden'; end if;
  execute replace(d, anker, neu || anker);
end $$;
