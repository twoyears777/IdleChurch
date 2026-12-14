-- Idle Church 1.0.0 – Schalter für die Dreieinigkeit (Wunsch Lukas 14.12.2026): Jahwe und Heiliger Geist (legendär),
-- Mini-Event „Die Dreieinigkeit“ bis 31.12.2026, Nacht-/Dämmerungsvögel häufiger auf den Event-Welten, Neuigkeiten „Es werde Licht“.
-- Erst nur für Tester (Lukas sieht die Neuigkeiten zuerst), danach im Admin-Panel freigeben. Rein additiv; vor dem Push auf main ausführen.
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('dreieinigkeit', 'tester', 'Dreieinigkeit (1.0.0)',
   'Jahwe (legendär, „Es werde …“: erschafft ein zusätzliches Ministry) und Heiliger Geist (legendär, „Pfingstfeuer“) aus der Goldtruhe; Mini-Event bis 31.12.2026 (alle drei Legendären → Profil-Hintergrund und Ladebildschirm, sichere Legendäre = eine fehlende); seltene Nacht-/Dämmerungsvögel 4× häufiger auf Event-Welten; Neuigkeiten-Fenster 1.0. Aus: Jahwe/Geist verschwinden aus Truhen, Album und Welt (gefundene Karten bleiben gespeichert).', null)
on conflict (name) do nothing;
