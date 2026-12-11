-- Idle Church 0.95.0 – Schalter planen (Wunsch Lukas 11.12.2026: „Schalter geht auf an für alle um … Uhr“).
-- Nur „für alle an“ (Lukas a1). Pro Schalter höchstens ein Plan. Optional eine Update-Meldung an alle Konten, die zur
-- geplanten Zeit mitgeht (Lukas b2) – nur, wenn der Schalter noch nie für alle frei war (wie beim Freigeben im Panel).
-- Ausgeführt wird ohne Cron (das Supabase-Projekt ist geteilt): idlechurch_schalter_lesen, die jedes Spiel jede Minute
-- abruft, setzt fällige Pläne zuerst um → wirkt spätestens ca. 1 Minute nach der Uhrzeit. Das Admin-Panel tut es beim Laden auch.
-- Das Spiel selbst ändert sich nicht (liest weiter { name: true|false|'tester' }). Rein additiv, kann jederzeit laufen.

alter table public.idlechurch_schalter add column if not exists geplant_um timestamptz;
alter table public.idlechurch_schalter add column if not exists geplant_von uuid;
alter table public.idlechurch_schalter add column if not exists geplant_titel text not null default '';
alter table public.idlechurch_schalter add column if not exists geplant_text text not null default '';

-- Fällige Pläne umsetzen (intern, nicht öffentlich). Zwei gleichzeitige Aufrufe: „for update skip locked“ + geplant_um = null
-- im selben Schritt → jeder Plan (und seine Meldung) genau einmal.
create or replace function public.idlechurch_schalter_plaene_ausfuehren()
 returns integer language plpgsql security definer set search_path to ''
as $function$
declare r record; v_n integer := 0; v_m integer;
begin
  if not exists (select 1 from public.idlechurch_schalter where geplant_um <= now()) then return 0; end if;
  for r in select * from public.idlechurch_schalter where geplant_um <= now() and name <> 'admin' for update skip locked loop
    update public.idlechurch_schalter set stufe = 'an', geaendert = now(), freigegeben = coalesce(freigegeben, now()),
      geplant_um = null, geplant_von = null, geplant_titel = '', geplant_text = '' where name = r.name;
    v_m := null;
    if r.geplant_titel <> '' and r.geplant_text <> '' and r.freigegeben is null then
      insert into public.idlechurch_meldungen (konto_id, titel, text, art)
        select k.id, r.geplant_titel, r.geplant_text, 'update' from public.idlechurch_konten k;
      get diagnostics v_m = row_count;
    end if;
    insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten)
      values (r.geplant_von, 'schalter_plan_ausgefuehrt', r.name,
        jsonb_build_object('stufe', 'an', 'um', r.geplant_um, 'titel', nullif(r.geplant_titel, ''), 'verschickt', v_m));
    v_n := v_n + 1;
  end loop;
  return v_n;
end $function$;
revoke all on function public.idlechurch_schalter_plaene_ausfuehren() from public, anon, authenticated;

-- Lesen fürs Spiel: wie bisher, nur vorher fällige Pläne umsetzen (deshalb volatile/plpgsql statt stable/sql; Aufruf per POST)
create or replace function public.idlechurch_schalter_lesen()
 returns json language plpgsql security definer set search_path to ''
as $function$
begin
  perform public.idlechurch_schalter_plaene_ausfuehren();
  return (select coalesce(json_object_agg(name, case stufe when 'an' then to_json(true) when 'aus' then to_json(false)
    else to_json('tester'::text) end), '{}'::json) from public.idlechurch_schalter where name <> 'admin');
end $function$;
revoke all on function public.idlechurch_schalter_lesen() from public;
grant execute on function public.idlechurch_schalter_lesen() to anon, authenticated;

-- Admin: Pläne. aktion 'liste' → [{ name, um, titel, text }] (setzt fällige vorher um)
--        'planen' { name, um, titel?, text? } → { ok }   'loeschen' { name } → { ok }
create or replace function public.idlechurch_admin_schalter_plan(p_token text, p_aktion text, p_daten jsonb default '{}'::jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare
  v_admin uuid := public.idlechurch_admin_konto(p_token);
  d jsonb := coalesce(p_daten, '{}'::jsonb);
  v_um timestamptz; v_titel text := btrim(coalesce(d ->> 'titel', '')); v_text text := btrim(coalesce(d ->> 'text', ''));
  s public.idlechurch_schalter;
begin
  if v_admin is null then return json_build_object('fehler', 'sitzung'); end if;
  perform public.idlechurch_schalter_plaene_ausfuehren();

  if p_aktion = 'liste' then
    return (select coalesce(json_agg(json_build_object('name', name, 'um', geplant_um, 'titel', geplant_titel, 'text', geplant_text)
      order by geplant_um), '[]') from public.idlechurch_schalter where geplant_um is not null);
  end if;

  select * into s from public.idlechurch_schalter where name = d ->> 'name' and name <> 'admin';
  if not found then return json_build_object('fehler', 'nicht_gefunden'); end if;

  if p_aktion = 'planen' then
    begin v_um := (d ->> 'um')::timestamptz; exception when others then return json_build_object('fehler', 'ungueltig'); end;
    if v_um is null or v_um <= now() then return json_build_object('fehler', 'vergangen'); end if;
    if v_um > now() + interval '90 days' then return json_build_object('fehler', 'ungueltig'); end if;
    if s.stufe = 'an' then return json_build_object('fehler', 'schon_an'); end if;
    if (v_titel = '') <> (v_text = '') or char_length(v_titel) > 80 or char_length(v_text) > 600
      or (v_titel <> '' and s.freigegeben is not null) then return json_build_object('fehler', 'ungueltig'); end if;
    update public.idlechurch_schalter set geplant_um = v_um, geplant_von = v_admin, geplant_titel = v_titel, geplant_text = v_text
      where name = s.name;
    insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten)
      values (v_admin, 'schalter_planen', s.name, jsonb_build_object('stufe', 'an', 'um', v_um, 'titel', nullif(v_titel, '')));

  elsif p_aktion = 'loeschen' then
    if s.geplant_um is null then return json_build_object('fehler', 'nicht_gefunden'); end if;
    update public.idlechurch_schalter set geplant_um = null, geplant_von = null, geplant_titel = '', geplant_text = '' where name = s.name;
    insert into public.idlechurch_admin_log (konto_id, aktion, ziel, daten)
      values (v_admin, 'schalter_plan_loeschen', s.name, jsonb_build_object('um', s.geplant_um));

  else
    return json_build_object('fehler', 'unbekannt');
  end if;
  return json_build_object('ok', true);
end $function$;
revoke all on function public.idlechurch_admin_schalter_plan(text, text, jsonb) from public;
grant execute on function public.idlechurch_admin_schalter_plan(text, text, jsonb) to anon, authenticated;
