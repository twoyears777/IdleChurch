-- 1.5.2 (16.12.2026): Hand-Backups von Spielständen (Admin).
-- Die Tabelle idlechurch_spielstand_sicherungen räumt beim Speichern selbst auf – Kopien dort sind nicht dauerhaft.
-- Diese Tabelle wird von keiner Funktion aufgeräumt. Kein Zugriff für anon/authenticated (RLS ohne Policies).
-- Nur Server, kein App-Update. Zurückspielen: idlechurch_admin_stand_setzen(konto_id, spielstand).
create table if not exists public.idlechurch_admin_backups (
  id bigint generated always as identity primary key,
  konto_id uuid not null,
  spielstand jsonb not null,
  stand_zeit bigint,
  notiz text,
  erstellt timestamptz not null default now()
);
alter table public.idlechurch_admin_backups enable row level security;
revoke all on public.idlechurch_admin_backups from anon, authenticated;

-- Backup anlegen (Beispiel):
-- insert into public.idlechurch_admin_backups (konto_id, spielstand, stand_zeit, notiz)
-- select id, spielstand, stand_zeit, 'Notiz' from public.idlechurch_konten where id = '<konto-id>';
