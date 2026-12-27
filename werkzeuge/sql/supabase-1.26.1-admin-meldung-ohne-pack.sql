-- Admin-Panel: Meldung geht auch raus, wenn der Spieler das angehängte Booster-Pack schon hat – dann ohne Pack
-- (vorher verwarf „on conflict do nothing“ die ganze Meldung samt Text und Segen). Antwort neu mit ohne_pack.
-- Ändert nur einzelne Stellen in public.idlechurch_admin (Stand davor: 0.81.0 ff.); bricht ab, wenn eine nicht genau einmal passt.
do $m$
declare
  f text := pg_get_functiondef('public.idlechurch_admin(text,text,jsonb)'::regprocedure);
  p text[][] := array[
    ['v_n integer;', 'v_n integer; v_ohne integer;'],
    ['      insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, bild, segen, karten, booster, frage)
      select id,', '      , neu as (insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, bild, segen, karten, booster, frage)
      select id,'],
    ['coalesce(d -> ''karten'', ''[]''::jsonb), coalesce(d ->> ''booster'', ''''),', 'coalesce(d -> ''karten'', ''[]''::jsonb),
        case when exists (select 1 from public.idlechurch_meldungen m where m.konto_id = ziel.id and m.booster = d ->> ''booster'')
          then '''' else coalesce(d ->> ''booster'', '''') end,'],
    ['      on conflict (konto_id, booster) where booster <> '''' do nothing;
      get diagnostics v_n = row_count;', '      on conflict (konto_id, booster) where booster <> '''' do nothing returning booster)
      select count(*), count(*) filter (where booster = '''' and coalesce(d ->> ''booster'', '''') <> '''') into v_n, v_ohne from neu;'],
    ['jsonb_build_object(''verschickt'', v_n);

  elsif p_aktion = ''meldung_loeschen''', 'jsonb_build_object(''verschickt'', v_n, ''ohne_pack'', v_ohne);

  elsif p_aktion = ''meldung_loeschen'''],
    ['''verschickt'', v_n, ''stand_zeit''', '''verschickt'', v_n, ''ohne_pack'', v_ohne, ''stand_zeit''']];
begin
  for i in 1 .. array_length(p, 1) loop
    if (length(f) - length(replace(f, p[i][1], ''))) / length(p[i][1]) <> 1 then raise exception 'Stelle % passt nicht genau einmal', i; end if;
    f := replace(f, p[i][1], p[i][2]);
  end loop;
  execute f;
end $m$;
