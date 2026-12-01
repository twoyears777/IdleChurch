-- Idle Church 0.22.1 (Sicherheits-Check) – Server Teil 2. ERST BEIM RELEASE von 0.22.1 anwenden
-- (Supabase-Projekt „manna“, apply_migration „idlechurch_0221_sicherheit_teil2“), weil die Live-App 0.22.0
-- sonst „mindestens 6 Zeichen“ / „Warte 5 Minuten“ anzeigt. Teil 1 ist seit 01.12.2026 aktiv.

-- Passwort-Raten: Sperre wird bei Wiederholung länger (5 Min., 15 Min., danach je 1 Std.), zählt 24 Std.
alter table public.idlechurch_konten add column if not exists sperren integer not null default 0;

create or replace function public.idlechurch_anmelden(p_benutzername text, p_passwort text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare k public.idlechurch_konten; v_sperren integer;
begin
  select * into k from public.idlechurch_konten where lower(benutzername) = lower(btrim(coalesce(p_benutzername, '')));
  if k.id is null or k.passwort_hash is null then
    perform extensions.crypt(coalesce(p_passwort, ''), extensions.gen_salt('bf')); -- gleiche Antwortzeit
    return json_build_object('fehler', 'falsch');
  end if;
  if k.gesperrt_bis is not null and k.gesperrt_bis > now() then return json_build_object('fehler', 'gesperrt'); end if;
  if char_length(coalesce(p_passwort, '')) > 100 or k.passwort_hash <> extensions.crypt(coalesce(p_passwort, ''), k.passwort_hash) then
    if k.fehlversuche + 1 >= 5 then
      v_sperren := case when k.gesperrt_bis is null or k.gesperrt_bis < now() - interval '24 hours' then 1 else k.sperren + 1 end;
      update public.idlechurch_konten set fehlversuche = 0, sperren = v_sperren,
        gesperrt_bis = now() + case v_sperren when 1 then interval '5 minutes' when 2 then interval '15 minutes' else interval '1 hour' end
        where id = k.id;
    else
      update public.idlechurch_konten set fehlversuche = fehlversuche + 1 where id = k.id;
    end if;
    return json_build_object('fehler', 'falsch');
  end if;
  update public.idlechurch_konten set fehlversuche = 0, sperren = 0, gesperrt_bis = null where id = k.id;
  return json_build_object('token', public.idlechurch_sitzung_neu(k.id), 'benutzername', k.benutzername);
end $function$;

-- Neue Konten: Passwort mindestens 8 Zeichen (bestehende Passwörter gelten weiter)
create or replace function public.idlechurch_registrieren(p_benutzername text, p_passwort text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_name text := btrim(coalesce(p_benutzername, '')); v_id uuid;
begin
  if v_name !~ '^[A-Za-z0-9ÄÖÜäöüß_.-]{3,16}$' then return json_build_object('fehler', 'name_ungueltig'); end if;
  if char_length(coalesce(p_passwort, '')) < 8 or char_length(p_passwort) > 100 then return json_build_object('fehler', 'passwort_kurz'); end if;
  if (select count(*) from public.idlechurch_konten where erstellt > now() - interval '10 minutes') >= 30 then
    return json_build_object('fehler', 'zu_oft');
  end if;
  if exists (select 1 from public.idlechurch_konten where lower(benutzername) = lower(v_name)) then
    return json_build_object('fehler', 'name_vergeben');
  end if;
  insert into public.idlechurch_konten (benutzername, passwort_hash)
    values (v_name, extensions.crypt(p_passwort, extensions.gen_salt('bf')))
    returning id into v_id;
  return json_build_object('token', public.idlechurch_sitzung_neu(v_id), 'benutzername', v_name);
exception when unique_violation then
  return json_build_object('fehler', 'name_vergeben');
end $function$;
