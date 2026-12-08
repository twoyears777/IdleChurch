-- Idle Church 0.61.0 – Fake-Angebot Diamanttruhe (Wunsch Lukas, 08.12.2026). Rein additiv.
-- Jeder Tipp auf „Kaufen“ wird gespeichert: Konto (falls angemeldet, sonst null = „ohne Konto“), Version, Zeit.
-- Auswertung im Skill „Feedback checken“ (Benutzernamen nur im Chat).
create table if not exists public.idlechurch_diamant_versuche (
  id bigint generated always as identity primary key,
  konto_id uuid references public.idlechurch_konten(id) on delete set null,
  version text not null default '' check (char_length(version) <= 20),
  erstellt timestamptz not null default now()
);
alter table public.idlechurch_diamant_versuche enable row level security; -- kein direkter Zugriff, nur über die RPC
-- IP-Grenze: neue Art 'diamant' im IP-Log erlauben
alter table public.idlechurch_ip_log drop constraint if exists idlechurch_ip_log_art_check;
alter table public.idlechurch_ip_log add constraint idlechurch_ip_log_art_check
  check (art = any (array['fehlversuch'::text, 'registrierung'::text, 'feedback'::text, 'diamant'::text]));

create or replace function public.idlechurch_diamant_versuch(p_token text, p_version text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := case when coalesce(p_token, '') = '' then null else public.idlechurch_konto_von(p_token) end;
  v_ip text := public.idlechurch_ip_hash();
begin
  -- Schutz gegen Spam: höchstens 30 Versuche pro Stunde je IP
  if v_ip <> 'unbekannt' and (select count(*) from public.idlechurch_ip_log where art = 'diamant' and ip = v_ip and zeit > now() - interval '1 hour') >= 30 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  insert into public.idlechurch_diamant_versuche (konto_id, version) values (v_konto, left(coalesce(p_version, ''), 20));
  insert into public.idlechurch_ip_log (art, ip) values ('diamant', v_ip);
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_diamant_versuch(text, text) from public;
grant execute on function public.idlechurch_diamant_versuch(text, text) to anon, authenticated;
