-- Idle Church 0.82.0 – Schalter für „Profil-Karte gestalten“ (Wunsch Lukas 10.12.2026).
-- Erst nur für Tester (Lukas prüft auf seinem Konto), danach im Admin-Panel freigeben.
-- Rein additiv; vor dem Push auf main ausführen (nach supabase-0.81.0-admin.sql, braucht die Spalte beschreibung).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('profilkarte', 'tester', 'Profil-Karte gestalten (0.82.0)',
   'Spieler gestalten ihre Profil-Karte in der Rangliste: Hintergrund, bis zu 3 Lieblingskarten, Lieblingsvogel. Aus: Knopf „Karte gestalten“ weg, alle Profil-Karten sehen aus wie bisher.', null)
on conflict (name) do nothing;
