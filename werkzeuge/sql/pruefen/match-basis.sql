-- Das Nötigste von der echten Datenbank, damit die Match-Funktionen laufen: zwei Konten (Anna, Boese), Schalter an
create role anon nologin; create role authenticated nologin;
create schema cron; create function cron.schedule(a text, b text, c text) returns bigint language sql as 'select 1::bigint';
create table public.idlechurch_konten (id uuid primary key default gen_random_uuid(), benutzername text not null);
create table public.idlechurch_schalter (name text primary key, stufe text not null);
insert into public.idlechurch_konten (benutzername) values ('Anna'), ('Boese'); insert into public.idlechurch_schalter values ('matchdaten', 'an');
create function public.idlechurch_konto_von(p_token text) returns uuid language sql security definer set search_path to '' as $$ select id from public.idlechurch_konten where benutzername = p_token $$;
create function public.idlechurch_admin_konto(p_token text) returns uuid language sql as $$ select null::uuid $$;
