// Spielstand auf dem Gerät (localStorage), in zwei Teilen:
//  1. "lauf":      der aktuelle Durchlauf (Spenden, Stufen). Wird bei einem Prestige zurückgesetzt.
//  2. "dauerhaft": Segen und die Ministry-Karten mit ihren Boni. Bleibt bei einem Prestige.

const SCHLUESSEL = {
  lauf: 'idlechurch_lauf',
  dauerhaft: 'idlechurch_dauerhaft',
  zuletzt: 'idlechurch_zuletzt',
};

export const VERSION = 1;

export function neuerLauf(ministries) {
  const lauf = { version: VERSION, spenden: 0, ministries: {} };
  for (const m of ministries) {
    lauf.ministries[m.id] = {
      stufe: m.freischaltKosten === 0 ? 1 : 0, // freie Ministries starten mit Stufe 1
      fortschritt: 0,   // Sekunden im aktuellen Zyklus
      laeuft: false,    // läuft gerade ein Zyklus?
    };
  }
  return lauf;
}

export function neuDauerhaft(ministries) {
  const d = { version: VERSION, segen: 0, karten: {} };
  for (const m of ministries) d.karten[m.id] = { mitarbeiter: false, ausstattung: 0, tempo: 0 };
  return d;
}

function lesen(schluessel) {
  try {
    const roh = localStorage.getItem(schluessel);
    return roh ? JSON.parse(roh) : null;
  } catch {
    return null;
  }
}

function schreiben(schluessel, wert) {
  try {
    localStorage.setItem(schluessel, JSON.stringify(wert));
  } catch {
    // Speicher voll oder gesperrt: Spiel läuft trotzdem weiter
  }
}

// Ergänzt fehlende Ministries (z. B. wenn später neue Dateien dazukommen).
function ergaenzen(lauf, dauerhaft, ministries) {
  const leerLauf = neuerLauf(ministries);
  const leerDauer = neuDauerhaft(ministries);
  for (const m of ministries) {
    if (!lauf.ministries[m.id]) lauf.ministries[m.id] = leerLauf.ministries[m.id];
    if (!dauerhaft.karten[m.id]) dauerhaft.karten[m.id] = leerDauer.karten[m.id];
  }
  if (typeof lauf.spenden !== 'number' || !Number.isFinite(lauf.spenden)) lauf.spenden = 0;
  if (typeof dauerhaft.segen !== 'number' || !Number.isFinite(dauerhaft.segen)) dauerhaft.segen = 0;
}

export function laden(ministries) {
  const lauf = lesen(SCHLUESSEL.lauf) || neuerLauf(ministries);
  const dauerhaft = lesen(SCHLUESSEL.dauerhaft) || neuDauerhaft(ministries);
  ergaenzen(lauf, dauerhaft, ministries);
  const zuletzt = Number(lesen(SCHLUESSEL.zuletzt)) || null;
  return { lauf, dauerhaft, zuletzt };
}

export function speichern(zustand) {
  schreiben(SCHLUESSEL.lauf, zustand.lauf);
  schreiben(SCHLUESSEL.dauerhaft, zustand.dauerhaft);
  schreiben(SCHLUESSEL.zuletzt, Date.now());
}
