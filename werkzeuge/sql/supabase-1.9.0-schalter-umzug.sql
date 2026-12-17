-- Idle Church 1.9.0 – Schalter für den Umzug auf idlechurch.de (Wunsch Lukas 17.12.2026). Rein additiv; vor dem Push auf main
-- ausführen (Migration „idlechurch_1_9_0_schalter_umzug“).
-- Schalter: umzug = Fenster „Idle Church zieht um“ auf der alten Adresse (erst Tester), umzugpflicht = alte Adresse zeigt
-- nur noch den Umzug (kein „Später“, kein Weiterspielen) – erst nach der Testphase (Vorschlag Claude: ca. 7 Tage später).
insert into public.idlechurch_schalter (name, stufe, notiz, beschreibung, freigegeben) values
  ('umzug', 'tester', 'Umzug idlechurch.de (1.9.0)',
   'Alte Adresse (twoyears777.github.io): Fenster „Idle Church zieht um“ mit „Jetzt umziehen“/„Später“. Spielstand kommt per Code mit. Neue Adresse braucht keinen Schalter.', null),
  ('umzugpflicht', 'aus', 'Umzug Pflicht (1.9.0)',
   'Alte Adresse zeigt nur noch den Umzug: kein „Später“, kein Weiterspielen dort. Erst anschalten, wenn der Umzug auf allen Testgeräten klappt.', null)
on conflict (name) do nothing;
