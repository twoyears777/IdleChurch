-- Event-Schalter automatisch (Wunsch Lukas 31.12.2026, ohne Spiel-Update): jedes 48-h-Event geht 48 h vor dem Start
-- auf „tester“ und 24 h vor dem Start auf „an“. Maßgeblich ist idlechurch_events.start (Event-Kalender im Admin-Panel).
-- Jeder Schritt läuft je Event genau einmal (auto_tester/auto_an = erledigt um). Wer danach von Hand umstellt, behält recht:
-- steht der Schalter 24 h vor dem Start auf „aus“, bleibt er aus. Ein eigener Plan (geplant_um) geht dem Schritt „an“ vor.
alter table public.idlechurch_schalter
  add column if not exists auto_tester timestamptz,
  add column if not exists auto_an timestamptz;

create or replace function public.idlechurch_event_schalter_automatik(p_jetzt timestamptz default now())
returns integer language plpgsql security definer set search_path to '' as $$
declare r record; v_stufe text; v_n integer := 0;
begin
  for r in
    select s.name, s.stufe, s.geplant_um, s.auto_tester, s.auto_an, e.start
      from public.idlechurch_schalter s join public.idlechurch_events e on s.name = 'event:' || e.id
     where e.ende - e.start = interval '48 hours' and p_jetzt >= e.start - interval '48 hours' and p_jetzt < e.ende and s.auto_an is null
     for update of s skip locked
  loop
    v_stufe := r.stufe;
    if r.auto_tester is null then
      if v_stufe = 'aus' then v_stufe := 'tester'; end if;
      update public.idlechurch_schalter set auto_tester = p_jetzt where name = r.name;
    end if;
    if p_jetzt >= r.start - interval '24 hours' then
      if v_stufe = 'tester' and r.geplant_um is null then v_stufe := 'an'; end if;
      update public.idlechurch_schalter set auto_an = p_jetzt where name = r.name;
    end if;
    if v_stufe <> r.stufe then
      update public.idlechurch_schalter set stufe = v_stufe, geaendert = p_jetzt,
        freigegeben = case when v_stufe = 'an' then coalesce(freigegeben, p_jetzt) else freigegeben end where name = r.name;
      insert into public.idlechurch_admin_log (aktion, ziel, daten)
        values ('schalter_automatik', r.name, jsonb_build_object('stufe', v_stufe, 'vorher', r.stufe));
      v_n := v_n + 1;
    end if;
  end loop;
  return v_n;
end $$;
revoke all on function public.idlechurch_event_schalter_automatik(timestamptz) from public, anon, authenticated;

-- alle 5 Minuten, trifft damit auch 18:00 genau
select cron.schedule('event-schalter-automatik', '*/5 * * * *', $$select public.idlechurch_event_schalter_automatik()$$);

-- einmalig: noch weit entfernte Events zurück auf „aus“ (Lukas 31.12.2026: „die jeweiligen wieder auf aus“)
update public.idlechurch_schalter s set stufe = 'aus', geaendert = now()
  from public.idlechurch_events e
 where s.name = 'event:' || e.id and s.stufe = 'tester' and e.ende - e.start = interval '48 hours' and now() < e.start - interval '48 hours';
select public.idlechurch_event_schalter_automatik();
