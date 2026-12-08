-- Idle Church 0.67.0 – Diamanttruhe entfernt, Top 3 der Kaufversuche in der Neuigkeiten-Meldung (Wunsch Lukas, 08.12.2026).
-- Rein additiv: Tabelle idlechurch_diamant_versuche und RPC idlechurch_diamant_versuch bleiben (alte App-Versionen, Daten behalten).
-- Liefert nur Benutzername + Anzahl Versuche der 3 Konten mit den meisten Versuchen (ohne Konto und aus_rangliste nicht dabei).
create or replace function public.idlechurch_diamant_top3()
 returns json language sql stable security definer set search_path to ''
as $function$
  select json_build_object('liste', coalesce(json_agg(json_build_object('name', t.benutzername, 'anzahl', t.anzahl) order by t.anzahl desc, t.zuerst), '[]'::json))
  from (
    select k.benutzername, count(*)::int as anzahl, min(v.erstellt) as zuerst
    from public.idlechurch_diamant_versuche v
    join public.idlechurch_konten k on k.id = v.konto_id
    where not k.aus_rangliste
    group by k.id, k.benutzername
    order by anzahl desc, zuerst
    limit 3
  ) t;
$function$;
revoke all on function public.idlechurch_diamant_top3() from public;
grant execute on function public.idlechurch_diamant_top3() to anon, authenticated;
