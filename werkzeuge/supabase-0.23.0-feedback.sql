-- Idle Church 0.23.0 – Feedback-Button (Wunsch Lukas). Bereits angewendet am 01.12.2026 (apply_migration
-- „idlechurch_0230_feedback“), rein additiv: neue Tabelle + neue RPC, die Live-App 0.22.x ruft sie nicht auf.
-- Nur eingeloggte Spieler (Token wie beim Spielstand), höchstens 5 Meldungen pro Stunde je Konto, Text 1–500 Zeichen.
-- Auslesen: Skill „feedback checken“ (.claude/skills/feedback-checken/SKILL.md) per execute_sql.
create table if not exists public.idlechurch_feedback (
  id bigint generated always as identity primary key,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  art text not null check (art in ('bug', 'wunsch')),
  text text not null check (char_length(text) between 1 and 500),
  version text not null default '' check (char_length(version) <= 20),
  erstellt timestamptz not null default now(),
  erledigt boolean not null default false
);
alter table public.idlechurch_feedback enable row level security;
revoke all on public.idlechurch_feedback from anon, authenticated;
create index if not exists idlechurch_feedback_konto_zeit on public.idlechurch_feedback (konto_id, erstellt);

create or replace function public.idlechurch_feedback_senden(p_token text, p_art text, p_text text, p_version text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_text text := btrim(coalesce(p_text, ''));
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_art is null or p_art not in ('bug', 'wunsch') then return json_build_object('fehler', 'art'); end if;
  if char_length(v_text) < 1 or char_length(v_text) > 500 then return json_build_object('fehler', 'text'); end if;
  if (select count(*) from public.idlechurch_feedback where konto_id = v_konto and erstellt > now() - interval '1 hour') >= 5 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_feedback (konto_id, art, text, version)
    values (v_konto, p_art, v_text, left(coalesce(p_version, ''), 20));
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_feedback_senden(text, text, text, text) from public;
grant execute on function public.idlechurch_feedback_senden(text, text, text, text) to anon, authenticated;
