-- Idle Church 1.0.0 – Admin-Panel: Notizen zu Charakteren und Ministries (Wunsch Lukas, Go liegt vor).
-- Rein additiv: neue Tabelle + zwei Funktionen; das Spiel liest davon nichts. Beim Release vor dem Push auf main einspielen.
-- Sicherheit wie alle Admin-Funktionen (0.81.0): Tabelle mit RLS und ohne Rechte für anon/authenticated, Zugriff nur über
-- SECURITY-DEFINER-Funktionen, die jedes Mal die Admin-Sitzung prüfen (idlechurch_admin_konto). Änderungen stehen im Protokoll.
-- art: 'charakter' | 'ministry' | 'allgemein'; schluessel: id des Charakters/Ministrys ('' bei 'allgemein').

create table if not exists public.idlechurch_admin_notizen (
  art text not null check (art in ('charakter', 'ministry', 'allgemein')),
  schluessel text not null check (char_length(schluessel) <= 60),
  text text not null check (char_length(text) <= 5000),
  geaendert timestamptz not null default now(),
  primary key (art, schluessel)
);
alter table public.idlechurch_admin_notizen enable row level security;
revoke all on table public.idlechurch_admin_notizen from anon, authenticated;

create or replace function public.idlechurch_admin_notizen_laden(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_admin uuid := public.idlechurch_admin_konto(p_token);
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object('notizen', (select coalesce(json_agg(json_build_object('art', n.art, 'schluessel', n.schluessel,
    'text', n.text, 'geaendert', n.geaendert)), '[]'::json) from public.idlechurch_admin_notizen n));
end $function$;
revoke all on function public.idlechurch_admin_notizen_laden(text) from public;
grant execute on function public.idlechurch_admin_notizen_laden(text) to anon, authenticated;

-- Leerer Text (nur Leerzeichen zählt auch) = Notiz löschen
create or replace function public.idlechurch_admin_notiz_speichern(p_token text, p_art text, p_schluessel text, p_text text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  v_text text := coalesce(p_text, '');
  v_schluessel text := coalesce(p_schluessel, '');
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_art not in ('charakter', 'ministry', 'allgemein') or char_length(v_schluessel) > 60 or char_length(v_text) > 5000
     or (p_art = 'allgemein' and v_schluessel <> '') or (p_art <> 'allgemein' and v_schluessel !~ '^[a-z0-9_-]+$') then
    return json_build_object('fehler', 'ungueltig');
  end if;
  if btrim(v_text) = '' then
    delete from public.idlechurch_admin_notizen where art = p_art and schluessel = v_schluessel;
  else
    insert into public.idlechurch_admin_notizen (art, schluessel, text, geaendert) values (p_art, v_schluessel, v_text, now())
    on conflict (art, schluessel) do update set text = excluded.text, geaendert = now();
  end if;
  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten)
    values (v_admin, 'notiz_speichern', p_art || ':' || v_schluessel, json_build_object('laenge', char_length(v_text))::jsonb);
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_admin_notiz_speichern(text, text, text, text) from public;
grant execute on function public.idlechurch_admin_notiz_speichern(text, text, text, text) to anon, authenticated;
