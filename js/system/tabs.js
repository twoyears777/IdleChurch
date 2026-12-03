// SYSTEM (ab 0.36.0, Aufräum-Analyse B12): Zwei offene Tabs überschrieben sich gegenseitig den Spielstand (ein alter Tab
// holte Offline-Zeit nach und speicherte über den Fortschritt des anderen). Jetzt meldet sich jeder neue Tab über einen
// BroadcastChannel; alle älteren Tabs hören dann auf zu speichern (beiAnderemTab). Der neueste Tab gewinnt.
// Ohne BroadcastChannel (alte Browser) passiert nichts. Keine Texte, kein Design.
const KANAL = 'idlechurch-tab';

export function tabWache(beiAnderemTab) {
  if (typeof BroadcastChannel === 'undefined') return null;
  try {
    const kanal = new BroadcastChannel(KANAL);
    kanal.onmessage = (e) => { if (e.data === 'neu') beiAnderemTab(); };
    kanal.postMessage('neu');
    return kanal;
  } catch {
    return null;
  }
}
