-- Idle Church 1.40.0 – KI-Sprechblasen raus (Wunsch Lukas 01.01.2027). ERST NACH dem Live-Gang von 1.40.0 ausführen
-- (Migration „idlechurch_1_40_0_ki_raus“), danach die Edge Function „idlechurch-sprueche“ mit dem Stummel aus
-- werkzeuge/supabase/idlechurch-sprueche/index.ts überschreiben.
-- Der Schalter „gespraech“ bleibt vorerst auf „aus“ stehen: Alte App-Versionen (bis 1.39.2) hätten ohne Zeile „an“ als Voreinstellung.
do $$
declare
  v_alt text := pg_get_functiondef('public.idlechurch_admin(text,text,jsonb)'::regprocedure);
  v_neu text;
begin
  -- Übersicht ohne KI-Kosten, Konto löschen ohne idlechurch_ki_tage
  v_neu := regexp_replace(v_alt, E'\\n      ''ki'', \\(select [^\\n]*\\n[^\\n]*idlechurch_ki_budget[^\\n]*', '');
  v_neu := regexp_replace(v_neu, E'\\n[^\\n]*delete from public\\.idlechurch_ki_tage[^\\n]*', '');
  if v_neu like '%idlechurch_ki%' then raise exception 'idlechurch_admin: KI-Reste gefunden, nichts geändert'; end if;
  execute v_neu;
end $$;

drop function if exists public.idlechurch_ki_erlauben(text, text);
drop function if exists public.idlechurch_ki_kosten(integer);
drop table if exists public.idlechurch_ki_tage;
drop table if exists public.idlechurch_ki_budget;

update public.idlechurch_schalter
   set beschreibung = 'Ab 1.40.0 ohne Funktion (KI-Sprechblasen sind raus). Auf „aus“ lassen, solange alte App-Versionen unterwegs sind.'
 where name = 'gespraech';
