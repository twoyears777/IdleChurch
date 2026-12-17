-- 1.9.0 (17.12.2026): Spielsitzungen je Konto fürs Admin-Panel (Wunsch Lukas).
-- Nur Server, kein App-Update: idlechurch_konto_von läuft bei jedem Server-Kontakt des Spiels (Speichern ca. jede Minute,
-- Laden, Rangliste, Koop, KI …). Liegt der letzte Kontakt dieses Geräts (token_hash) weniger als 15 Min. zurück,
-- wird die laufende Sitzung verlängert (ende = jetzt), sonst beginnt eine neue. Je Konto bleiben die 30 neuesten.
-- Admin-Login (idlechurch_admin_konto) ist getrennt und erzeugt keine Sitzungen.
-- Teil 1 (Tabelle + Admin-RPC) sammelt noch nichts. Teil 2 (konto_von) erst mit dem Release – zusammen mit dem Satz
-- in der Datenschutzerklärung (js/inhalte/texte/rechtliches.js, Abschnitt 6).

-- ============ Teil 1 ============
create table if not exists public.idlechurch_spielsitzungen (
  id bigint generated always as identity primary key,
  konto_id uuid not null references public.idlechurch_konten(id) on delete cascade,
  token_hash text not null,
  start timestamptz not null default now(),
  ende timestamptz not null default now()
);
create index if not exists idlechurch_spielsitzungen_konto_ende on public.idlechurch_spielsitzungen (konto_id, ende desc);
alter table public.idlechurch_spielsitzungen enable row level security;
revoke all on public.idlechurch_spielsitzungen from anon, authenticated;

-- Admin: Sitzungen (neueste zuerst) + angemeldete Geräte eines Kontos. Geräte nummeriert nach Anmeldezeit (Gerät 1 = ältestes);
-- geraet = null bei Sitzungen eines inzwischen abgemeldeten Geräts. Token-Hashes verlassen den Server nicht.
create or replace function public.idlechurch_admin_spielsitzungen(p_token text, p_konto uuid)
returns json language plpgsql security definer set search_path to '' as $function$
begin
  if public.idlechurch_admin_konto(p_token) is null then return json_build_object('fehler', 'sitzung'); end if;
  return (with g as (
      select token_hash, erstellt, zuletzt, row_number() over (order by erstellt, token_hash) nr
      from public.idlechurch_sitzungen where konto_id = p_konto)
    select json_build_object(
      'sitzungen', (select coalesce(json_agg(json_build_object('start', s.start, 'ende', s.ende, 'geraet', g.nr) order by s.ende desc), '[]')
                    from public.idlechurch_spielsitzungen s left join g on g.token_hash = s.token_hash where s.konto_id = p_konto),
      'geraete', (select coalesce(json_agg(json_build_object('nr', nr, 'erstellt', erstellt, 'zuletzt', zuletzt) order by nr), '[]') from g)));
end $function$;
revoke all on function public.idlechurch_admin_spielsitzungen(text, uuid) from public;
grant execute on function public.idlechurch_admin_spielsitzungen(text, uuid) to anon, authenticated;

-- ============ Teil 2 (erst beim Release) ============
create or replace function public.idlechurch_konto_von(p_token text)
returns uuid language plpgsql security definer set search_path to '' as $function$
declare v_konto uuid; v_hash text;
begin
  if p_token is null or char_length(p_token) <> 64 then return null; end if;
  v_hash := encode(extensions.digest(p_token, 'sha256'), 'hex');
  update public.idlechurch_sitzungen set zuletzt = now()
    where token_hash = v_hash
      and zuletzt > now() - interval '365 days'
    returning konto_id into v_konto;
  -- ab 1.9.0: Spielsitzung mitschreiben; ein Fehler hier darf den Login nie stören
  if v_konto is not null then
    begin
      perform pg_advisory_xact_lock(hashtext('idlechurch_spielsitzung:' || v_hash));
      update public.idlechurch_spielsitzungen set ende = now()
        where id = (select id from public.idlechurch_spielsitzungen
                    where konto_id = v_konto and token_hash = v_hash and ende > now() - interval '15 minutes'
                    order by ende desc limit 1);
      if not found then
        insert into public.idlechurch_spielsitzungen (konto_id, token_hash) values (v_konto, v_hash);
        delete from public.idlechurch_spielsitzungen where id in (
          select id from public.idlechurch_spielsitzungen where konto_id = v_konto order by ende desc offset 30);
      end if;
    exception when others then null;
    end;
  end if;
  return v_konto;
end $function$;
