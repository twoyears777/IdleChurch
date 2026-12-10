-- Idle Church 0.76.0 – Meldung mit Ja/Nein-Frage (Wunsch Lukas 10.12.2026: Spieler nach einem Bug fragen „gelöst?“).
-- Rein additiv: frage = true → das Spiel zeigt „Ja“/„Nein“ statt eines Knopfs; die Antwort landet in antwort ('ja'/'nein').
-- Frage-Meldungen gibt die RPC nur zurück, wenn der Client p_mit_frage = true schickt (ab 0.76.0) – ältere Versionen
-- bekommen sie erst nach dem Update (gleiches Vorgehen wie Bild 0.42.0, Geschenk 0.62.1, Booster 0.75.0).
-- Erst bei „live“ ausführen (vor dem Push auf main).
alter table public.idlechurch_meldungen add column if not exists frage boolean not null default false;
alter table public.idlechurch_meldungen add column if not exists antwort text not null default ''
  check (antwort in ('', 'ja', 'nein'));

drop function if exists public.idlechurch_meldung_holen(text, boolean, boolean, boolean);
create or replace function public.idlechurch_meldung_holen(p_token text, p_mit_bild boolean default false,
  p_mit_geschenk boolean default false, p_mit_booster boolean default false, p_mit_frage boolean default false)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); m public.idlechurch_meldungen;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into m from public.idlechurch_meldungen
    where konto_id = v_konto and gesehen is null and (p_mit_bild or bild = '')
      and (p_mit_geschenk or (segen = 0 and karten = '[]'::jsonb))
      and (p_mit_booster or booster = '')
      and (p_mit_frage or not frage)
    order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf, 'bild', m.bild,
    'segen', m.segen, 'karten', m.karten, 'booster', m.booster, 'frage', m.frage);
end $function$;
revoke all on function public.idlechurch_meldung_holen(text, boolean, boolean, boolean, boolean) from public;
grant execute on function public.idlechurch_meldung_holen(text, boolean, boolean, boolean, boolean) to anon, authenticated;

-- Antwort speichern: nur für eigene, noch offene Frage-Meldungen; setzt zugleich „gesehen“ (genau einmal).
create or replace function public.idlechurch_meldung_antworten(p_token text, p_id bigint, p_antwort text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_id bigint;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_antwort not in ('ja', 'nein') then return json_build_object('fehler', 'antwort'); end if;
  update public.idlechurch_meldungen set gesehen = now(), antwort = p_antwort
    where id = p_id and konto_id = v_konto and frage and gesehen is null
    returning id into v_id;
  if v_id is null then return json_build_object('schon', true); end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_meldung_antworten(text, bigint, text) from public;
grant execute on function public.idlechurch_meldung_antworten(text, bigint, text) to anon, authenticated;
