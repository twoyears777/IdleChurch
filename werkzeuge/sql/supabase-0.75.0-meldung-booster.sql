-- Idle Church 0.75.0 – Meldungen mit Booster-Pack (Wunsch Lukas 10.12.2026: „Danke, dass du IdleChurch spielst“ + Pack mit 5 Karten).
-- Rein additiv: neue Spalte booster (id aus js/inhalte/booster.js, '' = kein Pack). Die RPC gibt Pack-Meldungen nur zurück,
-- wenn der Client p_mit_booster = true schickt (ab 0.75.0). Ältere Versionen bekommen sie gar nicht – sonst würden sie die
-- Meldung ohne Pack anzeigen und als gesehen markieren (gleiches Vorgehen wie bei Bild 0.42.0 und Geschenk 0.62.1).
-- Die Karten zieht das Spiel selbst beim Aufreißen; es merkt die Meldungs-id in dauerhaft.geschenke (nie doppelt).
-- Erst bei „live“ ausführen (vor dem Versand, siehe supabase-0.75.0-danke-an-alle.sql).
alter table public.idlechurch_meldungen add column if not exists booster text not null default ''
  check (booster ~ '^[a-z0-9-]{0,30}$');

drop function if exists public.idlechurch_meldung_holen(text, boolean, boolean);
create or replace function public.idlechurch_meldung_holen(p_token text, p_mit_bild boolean default false,
  p_mit_geschenk boolean default false, p_mit_booster boolean default false)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); m public.idlechurch_meldungen;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into m from public.idlechurch_meldungen
    where konto_id = v_konto and gesehen is null and (p_mit_bild or bild = '')
      and (p_mit_geschenk or (segen = 0 and karten = '[]'::jsonb))
      and (p_mit_booster or booster = '')
    order by erstellt limit 1;
  if not found then return json_build_object('keine', true); end if;
  return json_build_object('id', m.id, 'titel', m.titel, 'text', m.text, 'knopf', m.knopf, 'bild', m.bild,
    'segen', m.segen, 'karten', m.karten, 'booster', m.booster);
end $function$;
revoke all on function public.idlechurch_meldung_holen(text, boolean, boolean, boolean) from public;
grant execute on function public.idlechurch_meldung_holen(text, boolean, boolean, boolean) to anon, authenticated;

-- Nur 1× je Konto (Wunsch Lukas 10.12.2026 „dass jeder es wirklich nur 1x bekommt“):
-- (1) höchstens eine Meldung je Konto und Pack-id
create unique index if not exists idlechurch_meldungen_booster_einmal
  on public.idlechurch_meldungen (konto_id, booster) where booster <> '';
-- (2) Einlösen: setzt „gesehen“ nur, wenn noch nicht gesehen – genau ein Aufruf bekommt ok=true
--     (zwei Geräte mit demselben Konto gleichzeitig: nur eins darf das Pack aufreißen).
create or replace function public.idlechurch_meldung_einloesen(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_id bigint;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  update public.idlechurch_meldungen set gesehen = now()
    where id = p_id and konto_id = v_konto and gesehen is null
    returning id into v_id;
  if v_id is null then return json_build_object('schon', true); end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_meldung_einloesen(text, bigint) from public;
grant execute on function public.idlechurch_meldung_einloesen(text, bigint) to anon, authenticated;
