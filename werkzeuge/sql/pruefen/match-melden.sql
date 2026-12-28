-- Jede Prüfung bricht mit ihrem Namen ab, wenn sie nicht stimmt
create function pg_temp.soll(was text, stimmt boolean) returns void language plpgsql as $$ begin if stimmt is not true then raise exception 'FALSCH: %', was; end if; raise notice 'ok: %', was; end $$;
create function pg_temp.melde(wer text, kennung text, ich int, plaetze jsonb, ergebnis jsonb default null) returns text language sql as $$
  select coalesce(r->>'fehler', 'ok') from (select public.idlechurch_match_melden(wer, jsonb_strip_nulls(jsonb_build_object('kennung', kennung, 'art', 'freunde', 'ich', ich, 'plaetze', plaetze, 'ergebnis', ergebnis))) r) x $$;
create function pg_temp.reihe(k text) returns text language sql as $$ select string_agg(p.name || ':' || coalesce(c.benutzername, case when p.bot then 'bot' else 'gast' end) || ':' || coalesce(p.platz, 0) || ':' || coalesce(p.ko, 0), ' ' order by p.nr)
  from public.idlechurch_match_plaetze p join public.idlechurch_match_runden r on r.id = p.runde_id left join public.idlechurch_konten c on c.id = p.konto_id where r.kennung = k $$;
\set zwei '''[{"name":"Anna","figur":"mose"},{"name":"Boese","figur":"jakob"},{"bot":true,"figur":"isaak"}]'''
do $$ begin perform set_config('client_min_messages', 'notice', false); end $$;
select pg_temp.soll('Start und Ende', pg_temp.melde('Anna', 'ABCDEF-1', 0, :zwei) = 'ok' and pg_temp.melde('Boese', 'ABCDEF-1', 1, :zwei) = 'ok' and pg_temp.melde('Anna', 'ABCDEF-1', 0, :zwei, '{"sek":70,"plaetze":[{"platz":1,"ko":2},{"platz":2,"ko":0},{"platz":3,"ko":0}]}') = 'ok' and pg_temp.reihe('ABCDEF-1') = 'Anna:Anna:1:2 Boese:Boese:2:0 :bot:3:0');
select pg_temp.soll('ich = Bot wird abgelehnt', pg_temp.melde('Anna', 'ABCDEF-2', 2, :zwei) = 'wert' and pg_temp.reihe('ABCDEF-2') is null);
select pg_temp.soll('ein Platz je Konto', pg_temp.melde('Boese', 'ABCDEF-3', 1, :zwei) = 'ok' and pg_temp.melde('Boese', 'ABCDEF-3', 0, :zwei) = 'ok' and pg_temp.reihe('ABCDEF-3') = 'Anna:gast:0:0 Boese:Boese:0:0 :bot:0:0');
select pg_temp.soll('fürs eigene Ergebnis zählt das eigene Handy', pg_temp.melde('Boese', 'ABCDEF-3', 1, :zwei, '{"sek":99,"plaetze":[{"platz":3,"ko":0},{"platz":1,"ko":9}]}') = 'ok' and pg_temp.melde('Anna', 'ABCDEF-3', 0, :zwei, '{"sek":70,"plaetze":[{"platz":1,"ko":2},{"platz":2,"ko":0}]}') = 'ok' and pg_temp.reihe('ABCDEF-3') = 'Anna:Anna:1:2 Boese:Boese:1:9 :bot:0:0');
select pg_temp.soll('wer mittendrin kommt, übernimmt den Bot', pg_temp.melde('Anna', 'ABCDEF-4', 0, '[{"name":"Anna","figur":"mose"},{"bot":true,"figur":"jakob"}]') = 'ok' and pg_temp.melde('Boese', 'ABCDEF-4', 1, '[{"name":"Anna","figur":"mose"},{"name":"Boese","figur":"jakob"}]') = 'ok' and pg_temp.reihe('ABCDEF-4') = 'Anna:Anna:0:0 Boese:Boese:0:0');
select pg_temp.soll('Namen gesäubert', pg_temp.melde('Anna', 'ABCDEF-5', 0, jsonb_build_array(jsonb_build_object('name', '<b>Jörg Ş', 'figur', 'mose'), jsonb_build_object('name', U&'\202E\3164аЯ', 'figur', 'x<y'))) = 'ok' and pg_temp.reihe('ABCDEF-5') = 'bJörg Ş:Anna:0:0 :gast:0:0');
select pg_temp.soll('Bremse je Konto', (select count(*) filter (where x = 'ok') < 120 and count(*) filter (where x = 'takt') > 0 from (select pg_temp.melde('Anna', 'solo-anna-' || g, 0, :zwei) x from generate_series(1, 125) g) q));
insert into public.idlechurch_match_runden (kennung, art) select 'viele-' || lpad(g::text, 8, '0'), 'bots' from generate_series(1, 3000) g;
select pg_temp.soll('Bremse für alle', pg_temp.melde('Boese', 'ABCDEF-6', 0, :zwei) = 'takt' and pg_temp.melde('Boese', 'ABCDEF-4', 1, :zwei) = 'ok');
delete from public.idlechurch_konten where benutzername = 'Anna';
select pg_temp.soll('gelöschtes Konto bleibt weg', pg_temp.melde('Boese', 'ABCDEF-1', 1, :zwei, '{"sek":70,"plaetze":[{"platz":1,"ko":2},{"platz":2,"ko":0},{"platz":3,"ko":0}]}') = 'ok' and pg_temp.reihe('ABCDEF-1') = 'Boese:Boese:2:0 :bot:3:0');
set role anon;
do $$ begin perform 1 from public.idlechurch_match_plaetze; raise exception 'FALSCH: anon liest die Tabelle'; exception when insufficient_privilege then raise notice 'ok: anon liest nichts'; end $$;
