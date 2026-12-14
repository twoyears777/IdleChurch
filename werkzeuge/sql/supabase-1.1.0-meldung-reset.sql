-- Idle Church 1.1.0 – Meldungen, die eine Abklingzeit zurücksetzen (Wunsch Lukas 14.12.2026: Jesus stärker + Cooldown-Reset für einen Spieler).
-- Rein additiv: neue Spalte reset ('' = nichts, 'jesus' / 'geist' = Abklingzeit sofort zurück). Die RPC gibt Reset-Meldungen nur
-- zurück, wenn der Client p_mit_reset = true schickt (ab 1.1.0) – ältere Versionen würden sonst die Meldung ohne Reset anzeigen und
-- als gesehen markieren (gleiches Vorgehen wie Bild 0.42.0, Geschenk 0.62.1, Booster 0.75.0, Frage 0.76.0).
-- Das Spiel merkt die Meldungs-id in dauerhaft.geschenke (nie doppelt). Erst bei „live“ ausführen, vor dem Push auf main.
alter table public.idlechurch_meldungen add column if not exists reset text not null default ''
  check (reset in ('', 'jesus', 'geist'));

drop function if exists public.idlechurch_meldung_holen(text, boolean, boolean, boolean, boolean);
create or replace function public.idlechurch_meldung_holen(p_token text, p_mit_bild boolean default false,
  p_mit_geschenk boolean default false, p_mit_booster boolean default false, p_mit_frage boolean default false,
  p_mit_reset boolean default false)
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
      and (p_mit_reset or reset = '')
    order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf, 'bild', m.bild,
    'segen', m.segen, 'karten', m.karten, 'booster', m.booster, 'frage', m.frage, 'art', m.art, 'reset', m.reset);
end $function$;
revoke all on function public.idlechurch_meldung_holen(text, boolean, boolean, boolean, boolean, boolean) from public;
grant execute on function public.idlechurch_meldung_holen(text, boolean, boolean, boolean, boolean, boolean) to anon, authenticated;
