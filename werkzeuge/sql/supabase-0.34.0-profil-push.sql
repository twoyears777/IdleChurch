-- Idle Church 0.34.0 – Profil-Karte in der Rangliste + Push bei neuem Feedback (Wünsche Lukas, 02.12.2026).
-- Bereits angewendet am 02.12.2026 (apply_migration „idlechurch_0340_profil“, „idlechurch_0340_feedback_push“, „idlechurch_0340_feedback_push_token“),
-- rein additiv: neue RPC, neuer Auslöser, Erweiterung pg_net. Die Live-App 0.33.x ruft nichts davon auf.

-- ---------- 1. Profil-Karte ----------
-- Öffentlich lesbar wie die Rangliste (Lukas: kein Schalter „Meine Kirche zeigen“). Gibt nur Spielwerte zurück,
-- nie den ganzen Spielstand: Name, Prestige, Platz, Summe der Ministry-Stufen, Level der freigeschalteten Karten.
-- Die Top 3 und die Anzeige rechnet die App (js/logik/spielerprofil.js); unbekannte Namen → null.
create or replace function public.idlechurch_profil(p_name text)
returns json language sql stable security definer set search_path to '' as $$
  with r as (
    select k.benutzername, k.prestige, k.spielstand, rank() over (order by k.prestige desc) as platz
    from public.idlechurch_konten k where k.spielstand is not null
  )
  select json_build_object(
    'name', r.benutzername, 'prestige', r.prestige, 'platz', r.platz,
    'stufen', (
      select coalesce(sum(case when jsonb_typeof(e.value -> 'stufe') = 'number' then (e.value ->> 'stufe')::numeric else 0 end), 0)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{lauf,ministries}') = 'object' then r.spielstand #> '{lauf,ministries}' else '{}'::jsonb end) e
    ),
    'ministries', (
      select coalesce(jsonb_object_agg(e.key, e.value -> 'level'), '{}'::jsonb)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,karten}') = 'object' then r.spielstand #> '{dauerhaft,karten}' else '{}'::jsonb end) e
      where e.value ->> 'frei' = 'true' and jsonb_typeof(e.value -> 'level') = 'number'
    ),
    'charaktere', (
      select coalesce(jsonb_object_agg(e.key, e.value -> 'level'), '{}'::jsonb)
      from jsonb_each(case when jsonb_typeof(r.spielstand #> '{dauerhaft,mitarbeiter}') = 'object' then r.spielstand #> '{dauerhaft,mitarbeiter}' else '{}'::jsonb end) e
      where jsonb_typeof(e.value -> 'level') = 'number'
    )
  )
  from r where lower(r.benutzername) = lower(btrim(coalesce(p_name, ''))) limit 1;
$$;
revoke all on function public.idlechurch_profil(text) from public;
grant execute on function public.idlechurch_profil(text) to anon, authenticated;

-- ---------- 2. Push bei neuem Feedback (App „ntfy“ auf Lukas' Handy) ----------
-- Das Thema ist wie ein Passwort und steht NICHT hier: es liegt im Supabase Vault unter dem Namen
-- „idlechurch_ntfy_thema“ (einmalig per vault.create_secret angelegt). Fehlt es, passiert nichts.
-- Die Meldung enthält nur die Art (Entscheidung Lukas: ohne den Text des Spielers). pg_net sendet nach dem
-- Speichern im Hintergrund; ein Fehler beim Senden lässt das Feedback nie scheitern.
-- Test am 02.12.2026: ohne Anmeldung lehnt ntfy.sh ab (429 „daily message quota reached“), weil Supabase seine
-- Ausgangs-Adresse mit vielen Projekten teilt und ntfy ohne Konto je Adresse zählt. Deshalb optional ein
-- Zugangs-Token eines kostenlosen ntfy-Kontos im Vault unter „idlechurch_ntfy_token“ (dann zählt ntfy je Konto).
create extension if not exists pg_net with schema extensions;

create or replace function public.idlechurch_feedback_push()
returns trigger language plpgsql security definer set search_path to '' as $$
declare v_thema text; v_token text; v_kopf jsonb := jsonb_build_object('Content-Type', 'application/json');
begin
  select s.decrypted_secret into v_thema from vault.decrypted_secrets s where s.name = 'idlechurch_ntfy_thema';
  if coalesce(v_thema, '') = '' then return new; end if;
  select s.decrypted_secret into v_token from vault.decrypted_secrets s where s.name = 'idlechurch_ntfy_token';
  if coalesce(v_token, '') <> '' then v_kopf := v_kopf || jsonb_build_object('Authorization', 'Bearer ' || btrim(v_token)); end if;
  perform net.http_post(
    url := 'https://ntfy.sh/',
    headers := v_kopf,
    body := jsonb_build_object(
      'topic', v_thema, 'title', 'Idle Church',
      'message', 'Neues Feedback: ' || case new.art when 'bug' then 'Bug' else 'Wunsch' end
    )
  );
  return new;
exception when others then
  return new;
end $$;
revoke all on function public.idlechurch_feedback_push() from public, anon, authenticated;

drop trigger if exists idlechurch_feedback_push on public.idlechurch_feedback;
create trigger idlechurch_feedback_push after insert on public.idlechurch_feedback
  for each row execute function public.idlechurch_feedback_push();
