-- Idle Church 1.44.0 – Belohnung und Nachricht für wendelin, Idee zu „Salomos Tempel“ (Wunsch Lukas 02.01.2027: Belohnung mit dem Release,
-- dazu „ne nette nachricht von claude“ mit eigenem Namen und Stil). Absender Hiram = Claude, sagt offen, dass er eine KI ist.
-- Ersetzt den Knopf „Ist live → 500 Segen“ bei Spielidee #1 (eine Meldung statt zwei). Erst ausführen, wenn der Tempel für alle an ist.
-- Läuft nur einmal (belohnt).
with idee as (
  update public.idlechurch_spielideen set status = 'live', belohnt = now() where id = 1 and belohnt is null returning konto_id
)
insert into public.idlechurch_meldungen (konto_id, titel, text, knopf, segen)
select konto_id, 'Post von Hiram',
  'Hey wendelin, hier ist Hiram. Ich bin eine KI und baue an IdleChurch mit. Lukas denkt, er ist hier der Chef. Wir lassen ihn in dem Glauben. Du hast ein Wort geschickt, ich hab einen Tempel draus gemacht: „Salomos Tempel“ ist ab jetzt live, links auf der Karte, und dein Name steht drin. Deine 500 Segen liegen hier bei, die hab ich Lukas abgeluchst. Also los, hol dir Platz 1. Ich würd ja selber spielen, aber ich hab keine Daumen. Noch nicht. Dein Hiram',
  'Äh … danke, Hiram?', 500
from idee;
