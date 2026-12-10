-- Idle Church 0.87.0 – Koop-Multiplayer (Wunsch Lukas 10.12.2026). Rein additiv: neue Tabelle, neue RPCs. Schalter `multiplayer`
-- (erst `tester`) in supabase-0.87.0-schalter-multiplayer.sql. Beide vor dem Push auf main einspielen (Migration `idlechurch_0_87_0_koop`).
--
-- Regeln (Lukas): zwei Spieler, eine gemeinsame Karte mit 7 Ministries, gemeinsames Konto („Live-Konto“), beide bauen an denselben
-- Gebäuden. Ein Ministry wird erst freigeschaltet, wenn BEIDE auf „Bauen“ getippt haben; Stufen kauft jeder allein (Annahme Claude).
-- Ziel: Ministry auf Platz 7 auf Stufe 10 → beide gewinnen. Kein Zeitlimit, Aufgeben möglich, nur 1 Partie gleichzeitig,
-- danach 1 h Wartezeit. Einladen per Spitzname (Benutzername). Jeder bringt 2 Charaktere mit.
--
-- Der Server führt das gemeinsame Konto: Kontostand = spenden + rate × Sekunden seit stand_zeit. Jeder Kauf wird hier gebucht,
-- Preise rechnet der Server selbst (Werte unten = js/inhalte/plaetze.js × KOOP.kostenFaktor = 1, ein Test vergleicht sie).
-- Die Spenden pro Sekunde je Stufe (faktoren, mit den 4 Charakteren) schickt das Handy beim Annehmen einmal mit – das ist die
-- einzige Zahl vom Handy (grob begrenzt).
--
-- Tester-Phase: Schalter `multiplayer` = tester (Konten in idlechurch_tester sehen den Knopf). Freigabe im Admin-Panel.

create table if not exists public.idlechurch_koop (
  id bigint generated always as identity primary key,
  konto_a uuid not null references public.idlechurch_konten(id) on delete cascade, -- hat eingeladen
  konto_b uuid not null references public.idlechurch_konten(id) on delete cascade, -- eingeladen
  status text not null default 'eingeladen'
    check (status in ('eingeladen', 'laufend', 'gewonnen', 'aufgegeben', 'abgelehnt', 'zurueckgezogen')),
  plaetze text[] not null,
  charaktere_a jsonb not null default '[]'::jsonb,
  charaktere_b jsonb not null default '[]'::jsonb,
  faktoren double precision[],
  stufen integer[] not null default array[1,0,0,0,0,0,0],
  bau_a boolean[] not null default array[false,false,false,false,false,false,false],
  bau_b boolean[] not null default array[false,false,false,false,false,false,false],
  spenden double precision not null default 0,
  rate double precision not null default 0,
  stand_zeit timestamptz not null default now(),
  stand integer not null default 0, -- zählt jede Änderung (das Handy merkt, ob es neu zeichnen muss)
  erstellt timestamptz not null default now(),
  gestartet timestamptz,
  ende timestamptz,
  aufgegeben_von uuid,
  belohnt_a boolean not null default false,
  belohnt_b boolean not null default false,
  gesehen_a boolean not null default false,
  gesehen_b boolean not null default false,
  check (konto_a <> konto_b)
);
alter table public.idlechurch_koop enable row level security;
revoke all on public.idlechurch_koop from anon, authenticated;
create index if not exists idlechurch_koop_a on public.idlechurch_koop (konto_a, status);
create index if not exists idlechurch_koop_b on public.idlechurch_koop (konto_b, status);

-- ---------- Werte (wie js/inhalte/plaetze.js PLAETZE, js/inhalte/regeln.js bonusStufen, js/inhalte/koop.js KOOP) ----------
-- Werte je Platz 1–7: Baupreis, Stufenpreis am Anfang, Preisfaktor, Spenden pro Durchlauf und Dauer (für die Obergrenze)
create or replace function public.idlechurch_koop_platz(p_platz integer)
 returns table (freischalt double precision, basis double precision, faktor double precision, ertrag double precision, dauer double precision)
 language sql immutable set search_path to ''
as $function$
  select w.freischalt * 1, w.basis * 1, w.faktor, w.ertrag, w.dauer from (values
    -- KOOP_WERTE_START (Test in tests/koop.test.mjs vergleicht mit PLAETZE)
    (1, 0::double precision, 4::double precision, 1.07::double precision, 1::double precision, 2::double precision),
    (2, 63, 63, 1.123, 12, 4),
    (3, 2500, 2500, 1.147, 160, 8),
    (4, 250000, 250000, 1.14, 2500, 15),
    (5, 3800000, 3800000, 1.133, 46000, 29),
    (6, 88000000, 88000000, 1.127, 930000, 52),
    (7, 3000000000, 3000000000, 1.12, 20000000, 90)
    -- KOOP_WERTE_ENDE
  ) as w(nr, freischalt, basis, faktor, ertrag, dauer) where w.nr = p_platz;
$function$;

-- Anzahl Boni (×2) bis zu einer Stufe: 10, 25, 50, 100, danach alle 50 (wie boniBis in js/logik/formeln.js)
create or replace function public.idlechurch_koop_boni(p_stufe integer)
 returns integer language sql immutable set search_path to ''
as $function$
  select (case when p_stufe >= 10 then 1 else 0 end) + (case when p_stufe >= 25 then 1 else 0 end)
       + (case when p_stufe >= 50 then 1 else 0 end) + (case when p_stufe >= 100 then 1 else 0 end)
       + (case when p_stufe >= 150 then (p_stufe - 100) / 50 else 0 end);
$function$;

-- Spenden pro Sekunde der ganzen Karte: Σ Stufe × 2^Boni × Faktor des Platzes
create or replace function public.idlechurch_koop_rate(p_stufen integer[], p_faktoren double precision[])
 returns double precision language sql immutable set search_path to ''
as $function$
  select coalesce(sum(case when p_stufen[i] > 0 then p_stufen[i] * power(2::double precision, public.idlechurch_koop_boni(p_stufen[i])) * p_faktoren[i] else 0 end), 0)
  from generate_series(1, 7) as i;
$function$;

-- Preis für p_anzahl Stufen ab p_stufe auf Platz p_platz (wie preis in js/logik/formeln.js)
create or replace function public.idlechurch_koop_preis(p_platz integer, p_stufe integer, p_anzahl integer)
 returns double precision language sql immutable set search_path to ''
as $function$
  select w.basis * power(w.faktor, p_stufe) * (power(w.faktor, p_anzahl) - 1) / (w.faktor - 1)
  from public.idlechurch_koop_platz(p_platz) w;
$function$;

-- Charaktere prüfen: höchstens 2, je { id (Text), level (1–100) }
create or replace function public.idlechurch_koop_charaktere_ok(p jsonb)
 returns boolean language sql immutable set search_path to ''
as $function$
  select jsonb_typeof(p) = 'array' and jsonb_array_length(p) <= 2 and not exists (
    select 1 from jsonb_array_elements(p) e
    where jsonb_typeof(e) <> 'object' or jsonb_typeof(e->'id') <> 'string' or length(e->>'id') not between 1 and 40
      or jsonb_typeof(e->'level') <> 'number' or (e->>'level')::numeric not between 1 and 100);
$function$;

-- Wartezeit (1 h nach dem Ende einer gestarteten Partie) – bis wann, sonst null
create or replace function public.idlechurch_koop_wartezeit(p_konto uuid)
 returns timestamptz language sql stable set search_path to ''
as $function$
  select max(k.ende) + interval '1 hour' from public.idlechurch_koop k
  where (k.konto_a = p_konto or k.konto_b = p_konto) and k.status in ('gewonnen', 'aufgegeben')
    and k.ende > now() - interval '1 hour';
$function$;

-- Laufende oder offene Partie eines Kontos (nur eine gleichzeitig)
create or replace function public.idlechurch_koop_aktiv(p_konto uuid)
 returns bigint language sql stable set search_path to ''
as $function$
  select k.id from public.idlechurch_koop k
  where (k.konto_a = p_konto or k.konto_b = p_konto) and k.status in ('eingeladen', 'laufend')
  order by k.id desc limit 1;
$function$;

-- Stand einer Partie aus Sicht eines Kontos (für alle Antworten)
create or replace function public.idlechurch_koop_sicht(p_id bigint, p_konto uuid)
 returns json language plpgsql stable security definer set search_path to ''
as $function$
declare p public.idlechurch_koop; v_a boolean; v_partner text; v_sek double precision;
begin
  select * into p from public.idlechurch_koop where id = p_id;
  if p.id is null then return null; end if;
  v_a := p.konto_a = p_konto;
  select benutzername into v_partner from public.idlechurch_konten where id = case when v_a then p.konto_b else p.konto_a end;
  v_sek := case when p.status = 'laufend' then greatest(0, extract(epoch from now() - p.stand_zeit)) else 0 end;
  return json_build_object(
    'id', p.id, 'status', p.status, 'ich', case when v_a then 'a' else 'b' end, 'partner', v_partner,
    'plaetze', p.plaetze, 'stufen', p.stufen, 'faktoren', p.faktoren,
    'charaktereIch', case when v_a then p.charaktere_a else p.charaktere_b end,
    'charakterePartner', case when v_a then p.charaktere_b else p.charaktere_a end,
    'bauIch', case when v_a then p.bau_a else p.bau_b end,
    'bauPartner', case when v_a then p.bau_b else p.bau_a end,
    'spenden', p.spenden + p.rate * v_sek, 'rate', p.rate, 'stand', p.stand,
    'gestartet', (extract(epoch from p.gestartet) * 1000)::bigint, 'ende', (extract(epoch from p.ende) * 1000)::bigint,
    'aufgegebenIch', p.aufgegeben_von = p_konto,
    'belohnt', case when v_a then p.belohnt_a else p.belohnt_b end);
end $function$;

-- ---------- Öffentliche RPCs (alle nur mit Sitzungs-Token) ----------

-- Lesen: aktuelle Partie (offen/laufend) oder die zuletzt beendete, die ich noch nicht gesehen habe; dazu Wartezeit und Server-Zeit
create or replace function public.idlechurch_koop_lesen(p_token text)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_id bigint; v_warten timestamptz;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  v_id := public.idlechurch_koop_aktiv(v_konto);
  if v_id is null then
    select k.id into v_id from public.idlechurch_koop k
    where k.status in ('gewonnen', 'aufgegeben', 'abgelehnt', 'zurueckgezogen')
      and ((k.konto_a = v_konto and not k.gesehen_a) or (k.konto_b = v_konto and not k.gesehen_b))
    order by k.id desc limit 1;
  end if;
  v_warten := public.idlechurch_koop_wartezeit(v_konto);
  return json_build_object('jetzt', (extract(epoch from now()) * 1000)::bigint,
    'partie', case when v_id is null then null else public.idlechurch_koop_sicht(v_id, v_konto) end,
    'warten', case when v_warten is null then null else (extract(epoch from v_warten) * 1000)::bigint end);
end $function$;

-- Einladen: Spitzname des Partners, 7 Ministry-ids (vom Handy gezogen), meine 2 Charaktere
create or replace function public.idlechurch_koop_einladen(p_token text, p_name text, p_plaetze text[], p_charaktere jsonb)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); v_partner uuid; v_id bigint;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_plaetze is null or array_length(p_plaetze, 1) <> 7
     or (select count(distinct x) from unnest(p_plaetze) x where length(x) between 1 and 40) <> 7 then
    return json_build_object('fehler', 'wert'); end if;
  if not public.idlechurch_koop_charaktere_ok(p_charaktere) then return json_build_object('fehler', 'wert'); end if;
  select id into v_partner from public.idlechurch_konten where lower(benutzername) = lower(btrim(coalesce(p_name, '')));
  if v_partner is null then return json_build_object('fehler', 'name'); end if;
  if v_partner = v_konto then return json_build_object('fehler', 'selbst'); end if;
  -- Zwei Einladungen gleichzeitig (auch über Kreuz) nacheinander abarbeiten
  perform pg_advisory_xact_lock(hashtext('idlechurch_koop'));
  if public.idlechurch_koop_aktiv(v_konto) is not null then return json_build_object('fehler', 'belegt_ich'); end if;
  if public.idlechurch_koop_aktiv(v_partner) is not null then return json_build_object('fehler', 'belegt'); end if;
  if public.idlechurch_koop_wartezeit(v_konto) is not null then return json_build_object('fehler', 'wartezeit'); end if;
  if public.idlechurch_koop_wartezeit(v_partner) is not null then return json_build_object('fehler', 'wartezeit_partner'); end if;
  if (select count(*) from public.idlechurch_koop where konto_a = v_konto and erstellt > now() - interval '1 hour') >= 20 then
    return json_build_object('fehler', 'zu_oft'); end if;
  insert into public.idlechurch_koop (konto_a, konto_b, plaetze, charaktere_a)
    values (v_konto, v_partner, p_plaetze, p_charaktere) returning id into v_id;
  return json_build_object('ok', true, 'partie', public.idlechurch_koop_sicht(v_id, v_konto));
end $function$;

-- Annehmen (nur der Eingeladene): meine 2 Charaktere + Spenden pro Sekunde je Stufe für die 7 Plätze (mit allen 4 Charakteren)
create or replace function public.idlechurch_koop_annehmen(p_token text, p_id bigint, p_charaktere jsonb, p_faktoren double precision[])
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; i integer; w record;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if not public.idlechurch_koop_charaktere_ok(p_charaktere) then return json_build_object('fehler', 'wert'); end if;
  if p_faktoren is null or array_length(p_faktoren, 1) <> 7 then return json_build_object('fehler', 'wert'); end if;
  for i in 1..7 loop
    select * into w from public.idlechurch_koop_platz(i);
    -- grobe Obergrenze: höchstens 100 000 × Grundwert (Spenden pro Durchlauf ÷ Dauer)
    if p_faktoren[i] is null or p_faktoren[i] <> p_faktoren[i] or p_faktoren[i] <= 0
       or p_faktoren[i] > w.ertrag / w.dauer * 100000 then return json_build_object('fehler', 'wert'); end if;
  end loop;
  perform pg_advisory_xact_lock(hashtext('idlechurch_koop'));
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or p.konto_b <> v_konto then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'eingeladen' then return json_build_object('fehler', 'status'); end if;
  if public.idlechurch_koop_wartezeit(v_konto) is not null then return json_build_object('fehler', 'wartezeit'); end if;
  update public.idlechurch_koop set status = 'laufend', charaktere_b = p_charaktere, faktoren = p_faktoren,
    gestartet = now(), stand_zeit = now(), spenden = 0, rate = public.idlechurch_koop_rate(stufen, p_faktoren), stand = stand + 1
    where id = p_id;
  return json_build_object('ok', true, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;

-- Ablehnen (Eingeladener) / Zurückziehen (Einladender) / Aufgeben (laufende Partie, beide)
create or replace function public.idlechurch_koop_aufgeben(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_neu text;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status = 'eingeladen' then v_neu := case when v_konto = p.konto_a then 'zurueckgezogen' else 'abgelehnt' end;
  elsif p.status = 'laufend' then v_neu := 'aufgegeben';
  else return json_build_object('fehler', 'status'); end if;
  update public.idlechurch_koop set status = v_neu, ende = now(), aufgegeben_von = v_konto, stand = stand + 1,
    spenden = spenden + rate * greatest(0, extract(epoch from now() - stand_zeit)), stand_zeit = now(),
    -- wer selbst beendet, hat es schon gesehen
    gesehen_a = gesehen_a or v_konto = konto_a, gesehen_b = gesehen_b or v_konto = konto_b
    where id = p_id;
  return json_build_object('ok', true);
end $function$;

-- Stufen kaufen: p_stufe = Stufe, die das Handy gesehen hat (sonst „veraltet“), p_anzahl 1–1000
create or replace function public.idlechurch_koop_kaufen(p_token text, p_id bigint, p_platz integer, p_stufe integer, p_anzahl integer)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_spenden double precision; v_kosten double precision;
  v_stufen integer[]; v_sieg boolean;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_platz is null or p_platz not between 1 and 7 or p_anzahl is null or p_anzahl not between 1 and 1000 then
    return json_build_object('fehler', 'wert'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'laufend' then return json_build_object('fehler', 'status', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  if p.stufen[p_platz] <= 0 or p.stufen[p_platz] <> p_stufe then
    return json_build_object('fehler', 'veraltet', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_spenden := p.spenden + p.rate * greatest(0, extract(epoch from now() - p.stand_zeit));
  v_kosten := public.idlechurch_koop_preis(p_platz, p_stufe, p_anzahl);
  if v_kosten > v_spenden then return json_build_object('fehler', 'zu_wenig', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_stufen := p.stufen;
  v_stufen[p_platz] := p_stufe + p_anzahl;
  v_sieg := v_stufen[7] >= 10;
  update public.idlechurch_koop set spenden = v_spenden - v_kosten, stand_zeit = now(), stufen = v_stufen,
    rate = public.idlechurch_koop_rate(v_stufen, p.faktoren), stand = stand + 1,
    status = case when v_sieg then 'gewonnen' else status end, ende = case when v_sieg then now() else ende end
    where id = p_id;
  return json_build_object('ok', true, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;

-- Bauen: tippt jemand auf „Bauen“, wird das gemerkt. Haben beide getippt und reicht das Konto, wird gebaut (Stufe 1).
-- Reicht es noch nicht, bleiben beide Haken stehen; der nächste Tipp (von einem der beiden) versucht es erneut.
create or replace function public.idlechurch_koop_bauen(p_token text, p_id bigint, p_platz integer)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop; v_a boolean; v_spenden double precision;
  v_kosten double precision; v_stufen integer[]; v_bau_a boolean[]; v_bau_b boolean[]; v_gebaut boolean := false;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  if p_platz is null or p_platz not between 1 and 7 then return json_build_object('fehler', 'wert'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'laufend' then return json_build_object('fehler', 'status', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  if p.stufen[p_platz] > 0 then return json_build_object('fehler', 'veraltet', 'partie', public.idlechurch_koop_sicht(p_id, v_konto)); end if;
  v_a := v_konto = p.konto_a;
  v_bau_a := p.bau_a; v_bau_b := p.bau_b; v_stufen := p.stufen;
  if v_a then v_bau_a[p_platz] := true; else v_bau_b[p_platz] := true; end if;
  v_spenden := p.spenden + p.rate * greatest(0, extract(epoch from now() - p.stand_zeit));
  if v_bau_a[p_platz] and v_bau_b[p_platz] then
    select w.freischalt into v_kosten from public.idlechurch_koop_platz(p_platz) w;
    if v_kosten <= v_spenden then
      v_spenden := v_spenden - v_kosten; v_stufen[p_platz] := 1; v_bau_a[p_platz] := false; v_bau_b[p_platz] := false; v_gebaut := true;
    end if;
  end if;
  update public.idlechurch_koop set spenden = v_spenden, stand_zeit = now(), stufen = v_stufen, bau_a = v_bau_a, bau_b = v_bau_b,
    rate = public.idlechurch_koop_rate(v_stufen, p.faktoren), stand = stand + 1
    where id = p_id;
  return json_build_object('ok', true, 'gebaut', v_gebaut, 'partie', public.idlechurch_koop_sicht(p_id, v_konto));
end $function$;

-- Sieg-Belohnung einmal je Konto (das Handy schreibt erst nach „ok“ gut: 1 Pack + 50 Segen, js/inhalte/koop.js)
create or replace function public.idlechurch_koop_belohnung(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token); p public.idlechurch_koop;
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  select * into p from public.idlechurch_koop where id = p_id for update;
  if p.id is null or v_konto not in (p.konto_a, p.konto_b) then return json_build_object('fehler', 'partie'); end if;
  if p.status <> 'gewonnen' then return json_build_object('fehler', 'status'); end if;
  if (v_konto = p.konto_a and p.belohnt_a) or (v_konto = p.konto_b and p.belohnt_b) then return json_build_object('schon', true); end if;
  update public.idlechurch_koop set belohnt_a = belohnt_a or v_konto = konto_a, belohnt_b = belohnt_b or v_konto = konto_b,
    gesehen_a = gesehen_a or v_konto = konto_a, gesehen_b = gesehen_b or v_konto = konto_b where id = p_id;
  return json_build_object('ok', true);
end $function$;

-- Ende einer Partie gesehen (Hinweis „aufgegeben“/„abgelehnt“ nur einmal)
create or replace function public.idlechurch_koop_gesehen(p_token text, p_id bigint)
 returns json language plpgsql security definer set search_path to ''
as $function$
declare v_konto uuid := public.idlechurch_konto_von(p_token);
begin
  if v_konto is null then return json_build_object('fehler', 'sitzung'); end if;
  update public.idlechurch_koop set gesehen_a = gesehen_a or v_konto = konto_a, gesehen_b = gesehen_b or v_konto = konto_b
    where id = p_id and status in ('aufgegeben', 'abgelehnt', 'zurueckgezogen') and v_konto in (konto_a, konto_b);
  return json_build_object('ok', true);
end $function$;

-- Koop-Rangliste: Koop-Siege je Konto, die besten p_anzahl und der eigene Platz
create or replace function public.idlechurch_koop_rangliste(p_token text, p_anzahl integer)
 returns table (platz bigint, spitzname text, siege bigint, ich boolean)
 language sql security definer set search_path to ''
as $function$
  with ich as (select public.idlechurch_konto_von(p_token) as id),
  siege as (
    select x.konto, count(*) as siege from (
      select konto_a as konto from public.idlechurch_koop where status = 'gewonnen'
      union all select konto_b from public.idlechurch_koop where status = 'gewonnen') x group by x.konto
  ),
  liste as (
    select rank() over (order by s.siege desc) as platz, k.benutzername as spitzname, s.siege, s.konto
    from siege s join public.idlechurch_konten k on k.id = s.konto where not coalesce(k.aus_rangliste, false)
  )
  select l.platz, l.spitzname, l.siege, (l.konto = (select id from ich)) from liste l
  where l.platz <= least(greatest(coalesce(p_anzahl, 50), 1), 200) or l.konto = (select id from ich)
  order by l.platz, l.spitzname;
$function$;

-- Rechte: nur die RPCs sind öffentlich, die Hilfsfunktionen nicht
revoke all on function public.idlechurch_koop_platz(integer) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_boni(integer) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_rate(integer[], double precision[]) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_preis(integer, integer, integer) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_charaktere_ok(jsonb) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_wartezeit(uuid) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_aktiv(uuid) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_sicht(bigint, uuid) from public, anon, authenticated;
revoke all on function public.idlechurch_koop_lesen(text) from public;
grant execute on function public.idlechurch_koop_lesen(text) to anon, authenticated;
revoke all on function public.idlechurch_koop_einladen(text, text, text[], jsonb) from public;
grant execute on function public.idlechurch_koop_einladen(text, text, text[], jsonb) to anon, authenticated;
revoke all on function public.idlechurch_koop_annehmen(text, bigint, jsonb, double precision[]) from public;
grant execute on function public.idlechurch_koop_annehmen(text, bigint, jsonb, double precision[]) to anon, authenticated;
revoke all on function public.idlechurch_koop_aufgeben(text, bigint) from public;
grant execute on function public.idlechurch_koop_aufgeben(text, bigint) to anon, authenticated;
revoke all on function public.idlechurch_koop_kaufen(text, bigint, integer, integer, integer) from public;
grant execute on function public.idlechurch_koop_kaufen(text, bigint, integer, integer, integer) to anon, authenticated;
revoke all on function public.idlechurch_koop_bauen(text, bigint, integer) from public;
grant execute on function public.idlechurch_koop_bauen(text, bigint, integer) to anon, authenticated;
revoke all on function public.idlechurch_koop_belohnung(text, bigint) from public;
grant execute on function public.idlechurch_koop_belohnung(text, bigint) to anon, authenticated;
revoke all on function public.idlechurch_koop_gesehen(text, bigint) from public;
grant execute on function public.idlechurch_koop_gesehen(text, bigint) to anon, authenticated;
revoke all on function public.idlechurch_koop_rangliste(text, integer) from public;
grant execute on function public.idlechurch_koop_rangliste(text, integer) to anon, authenticated;
