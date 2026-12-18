-- Idle Church 1.9.2 – Umzug: „angekommen“ (Wunsch Lukas 18.12.2026: Umzug reibungslos, immer genau sagen, was zu tun ist).
-- Bisher hieß „abgeholt“ für die alte Seite schon „Umzug geschafft, altes Symbol löschen“ – auch wenn der Stand nur im
-- Fenster über der alten App (iPhone) gelandet war und die neue App noch fehlte. Jetzt meldet die neue Adresse extra,
-- wenn der Stand in der neuen Homebildschirm-App (bzw. am Computer) angekommen ist; erst dann sagt die alte Seite „geschafft“.
-- Rein additiv (neue Spalte, neue Funktion, Status liefert zusätzlich 'angekommen'); 1.9.0/1.9.1 lesen nur 'abgeholt'.
-- Vor dem Push auf main ausführen (Migration „idlechurch_1_9_2_umzug_angekommen“).

alter table public.idlechurch_umzug add column if not exists angekommen timestamptz;

-- Neue Adresse: Stand ist in der neuen App angekommen → { ok: true } | { fehler: 'unbekannt' }
create or replace function public.idlechurch_umzug_angekommen(p_code text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_code text;
begin
  update public.idlechurch_umzug set angekommen = coalesce(angekommen, now()), abgeholt = coalesce(abgeholt, now())
    where code = public.idlechurch_umzug_code_sauber(p_code) and aktualisiert > now() - interval '60 days'
    returning code into v_code;
  if v_code is null then return json_build_object('fehler', 'unbekannt'); end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_umzug_angekommen(text) from public;
grant execute on function public.idlechurch_umzug_angekommen(text) to anon, authenticated;

-- Status (alte Seite): → { abgeholt: bool, angekommen: bool } | { fehler: 'unbekannt' }
create or replace function public.idlechurch_umzug_status(p_code text, p_schluessel text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare u public.idlechurch_umzug;
begin
  select * into u from public.idlechurch_umzug
    where code = public.idlechurch_umzug_code_sauber(p_code) and schluessel_hash = md5(coalesce(p_schluessel, ''));
  if u.code is null then return json_build_object('fehler', 'unbekannt'); end if;
  return json_build_object('abgeholt', u.abgeholt is not null, 'angekommen', u.angekommen is not null);
end $function$;
revoke all on function public.idlechurch_umzug_status(text, text) from public;
grant execute on function public.idlechurch_umzug_status(text, text) to anon, authenticated;
