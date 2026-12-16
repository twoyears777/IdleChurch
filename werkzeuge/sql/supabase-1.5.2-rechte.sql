-- Idle Church 1.5.2 – Prüfung 16.12.2026 (Sicherheit): Drei Tabellen hatten für anon/authenticated noch die Rechte
-- TRUNCATE, REFERENCES, TRIGGER (Standard-Rechte von Supabase bei neuen Tabellen). Über die REST-Schnittstelle sind sie nicht
-- nutzbar (RLS an, keine Policies, das Spiel spricht nur über RPCs), sie gehören trotzdem weg – wie bei allen anderen Tabellen.
-- Ändert nichts am Spiel. Ausgeführt am 16.12.2026.
revoke truncate, references, trigger on public.idlechurch_diamant_versuche from anon, authenticated;
revoke truncate, references, trigger on public.idlechurch_ki_budget from anon, authenticated;
revoke truncate, references, trigger on public.idlechurch_ki_tage from anon, authenticated;
