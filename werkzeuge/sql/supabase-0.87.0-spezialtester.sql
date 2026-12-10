-- Idle Church 0.87.0 – Spezial-Tester (Wunsch Lukas 10.12.2026: einzelnen Konten gezielt Funktionen freigeben, z. B. Multiplayer).
-- Rolle „Spezial-Tester“ (Tabelle idlechurch_spezial_tester) + Freigaben je Schalter (idlechurch_spezial_freigaben).
-- Wirkung im Spiel: Ein Schalter auf Stufe 'tester' ist an für alle Tester (idlechurch_tester, Lukas 2b) UND für Spezial-Tester,
-- die für genau diesen Schalter freigegeben sind. Stufe 'an'/'aus' gilt wie bisher für alle.
-- Rein additiv; kann vor dem Push auf main ausgeführt werden (ältere Versionen lesen das neue Feld 'freigaben' nicht).
create table if not exists public.idlechurch_spezial_tester (
  konto_id uuid primary key references public.idlechurch_konten(id) on delete cascade,
  erstellt timestamptz not null default now()
);
create table if not exists public.idlechurch_spezial_freigaben (
  konto_id uuid not null references public.idlechurch_spezial_tester(konto_id) on delete cascade,
  schalter text not null references public.idlechurch_schalter(name) on delete cascade on update cascade,
  erstellt timestamptz not null default now(),
  primary key (konto_id, schalter)
);
alter table public.idlechurch_spezial_tester enable row level security;
alter table public.idlechurch_spezial_freigaben enable row level security;
revoke all on table public.idlechurch_spezial_tester from anon, authenticated;
revoke all on table public.idlechurch_spezial_freigaben from anon, authenticated;

-- Spiel: Tester-Frage liefert zusätzlich die eigenen Freigaben (nur Namen der Schalter, nur fürs eigene Konto)
create or replace function public.idlechurch_tester_pruefen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  return json_build_object('tester', exists (select 1 from public.idlechurch_tester where konto_id = v_konto),
    'freigaben', (select coalesce(json_agg(f.schalter order by f.schalter), '[]'::json) from public.idlechurch_spezial_freigaben f
                  where f.konto_id = v_konto and f.schalter <> 'admin'));
end $function$;
revoke all on function public.idlechurch_tester_pruefen(text) from public;
grant execute on function public.idlechurch_tester_pruefen(text) to anon, authenticated;

-- Admin-Panel: eigene RPC (prüft die Admin-Sitzung selbst, schreibt ins Protokoll)
--   liste                              → [{ id, name, seit, tester, freigaben: [schalter] }]
--   rolle_setzen    { konto, an }       Rolle geben/nehmen (nehmen löscht auch alle Freigaben)
--   freigabe_setzen { konto, name, an } Schalter für dieses Konto freigeben/sperren (nur mit Rolle)
create or replace function public.idlechurch_admin_spezial(p_token text, p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_konto uuid; v_name text;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  if d ? 'konto' then
    begin v_konto := (d ->> 'konto')::uuid; exception when others then return json_build_object('fehler', 'ungueltig'); end;
    select benutzername into v_name from public.idlechurch_konten where id = v_konto;
    if v_name is null then return json_build_object('fehler', 'nicht_gefunden'); end if;
  end if;

  if p_aktion = 'liste' then
    return (select coalesce(json_agg(json_build_object('id', k.id, 'name', k.benutzername, 'seit', s.erstellt,
      'tester', exists (select 1 from public.idlechurch_tester t where t.konto_id = s.konto_id),
      'freigaben', (select coalesce(json_agg(f.schalter order by f.schalter), '[]'::json) from public.idlechurch_spezial_freigaben f where f.konto_id = s.konto_id))
      order by k.benutzername), '[]'::json)
      from public.idlechurch_spezial_tester s join public.idlechurch_konten k on k.id = s.konto_id);

  elsif p_aktion = 'rolle_setzen' then
    if v_konto is null or jsonb_typeof(d -> 'an') <> 'boolean' then return json_build_object('fehler', 'ungueltig'); end if;
    if (d ->> 'an')::boolean then insert into public.idlechurch_spezial_tester (konto_id) values (v_konto) on conflict do nothing;
    else delete from public.idlechurch_spezial_tester where konto_id = v_konto; end if;

  elsif p_aktion = 'freigabe_setzen' then
    if v_konto is null or jsonb_typeof(d -> 'an') <> 'boolean' or coalesce(d ->> 'name', '') in ('', 'admin') then
      return json_build_object('fehler', 'ungueltig'); end if;
    if not exists (select 1 from public.idlechurch_spezial_tester where konto_id = v_konto) then return json_build_object('fehler', 'kein_spezial'); end if;
    if not exists (select 1 from public.idlechurch_schalter where name = d ->> 'name') then return json_build_object('fehler', 'nicht_gefunden'); end if;
    if (d ->> 'an')::boolean then
      insert into public.idlechurch_spezial_freigaben (konto_id, schalter) values (v_konto, d ->> 'name') on conflict do nothing;
    else delete from public.idlechurch_spezial_freigaben where konto_id = v_konto and schalter = d ->> 'name'; end if;

  else
    return json_build_object('fehler', 'unbekannt');
  end if;

  insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten) values (v_admin, 'spezial_' || p_aktion, v_name, d);
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_admin_spezial(text, text, jsonb) from public;
grant execute on function public.idlechurch_admin_spezial(text, text, jsonb) to anon, authenticated;
