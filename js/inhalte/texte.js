// INHALT: alle Texte, die im Spiel sichtbar sind.
// Nur hier Texte ändern, nirgends sonst. Die Texte liegen nach Bereichen in js/inhalte/texte/
// (Neuigkeiten und Update-Meldung: texte/neuigkeiten.js); diese Datei setzt TEXTE nur zusammen.
import { TEXTE_SPIEL } from './texte/spiel.js';
import { TEXTE_KARTEN } from './texte/karten.js';
import { TEXTE_FORTSCHRITT } from './texte/fortschritt.js';
import { TEXTE_KONTO } from './texte/konto.js';
import { TEXTE_NEUIGKEITEN } from './texte/neuigkeiten.js';
import { TEXTE_ERFOLGE } from './texte/erfolge.js';
import { TEXTE_SHOP } from './texte/shop.js';
import { TEXTE_EVENT } from './texte/event.js';
import { TEXTE_KOOP } from './texte/koop.js'; // ab 0.88.0: Koop-Multiplayer
import { TEXTE_DREIEINIGKEIT } from './texte/dreieinigkeit.js'; // ab 1.0.0
import { TEXTE_ICHBIN } from './texte/ichbin.js'; // ab 1.41.0: Rainbow-Karte
import { TEXTE_UMZUG } from './texte/umzug.js'; // ab 1.8.0: Umzug auf idlechurch.de
import { TEXTE_RAETSEL } from './texte/raetsel.js'; // ab 1.12.0: Jünger-Rätsel
import { TEXTE_TEMPEL } from './texte/tempel.js'; // ab 1.44.0: Minispiel Salomos Tempel
import { TEXTE_HIMMELFAHRT } from './texte/himmelfahrt.js'; // ab 1.15.0: Minispiel Himmelfahrt
import { TEXTE_WERBEN } from './texte/werben.js'; // ab 1.19.0: Freunde einladen
import { TEXTE_HEILIGENACHT } from './texte/heiligenacht.js'; // ab 1.24.0: Die Heilige Nacht
import { TEXTE_MATCH } from './texte/match.js'; // ab 1.26.0: Match-Spiel in der Wüste
import { TEXTE_EINSTIEG } from './texte/einstieg.js'; // ab 1.35.0: Einstieg für neue Spieler

export const TEXTE = {
  ...TEXTE_SPIEL,
  ...TEXTE_KARTEN,
  ...TEXTE_FORTSCHRITT,
  ...TEXTE_KONTO,
  ...TEXTE_NEUIGKEITEN,
  ...TEXTE_ERFOLGE,
  ...TEXTE_SHOP,
  bitteDrehen: 'Bitte dreh dein Handy hochkant', // ab 1.39.2, Vorschlag Claude
  ...TEXTE_EVENT,
  ...TEXTE_KOOP,
  ...TEXTE_DREIEINIGKEIT,
  ...TEXTE_ICHBIN, // ab 1.41.0
  ...TEXTE_UMZUG,
  ...TEXTE_RAETSEL,
  ...TEXTE_HIMMELFAHRT,
  ...TEXTE_TEMPEL,
  ...TEXTE_WERBEN,
  ...TEXTE_HEILIGENACHT,
  ...TEXTE_MATCH,
  ...TEXTE_EINSTIEG,
};
