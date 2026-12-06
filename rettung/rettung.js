// Hilfsseite „Spielstand retten“ (ab 0.52.2, Wunsch Lukas 06.12.2026, Meldung Till67). Kein Teil des Spiels:
// liest nur localStorage dieses Geräts, zeigt jede Kopie mit Eckdaten, stellt auf Wunsch eine wieder her.
// Ab 0.52.3: baut sich selbst auf (Aussehen + Inhalt), damit js/start.js sie vor dem Spielstart einblenden kann
// (auch in der Homebildschirm-App, ohne Seitenwechsel). Regeln in js/logik/rettung.js. Sendet nichts ins Netz.
import { standKopien, rettungGesehen, kopieWiederherstellen } from '../js/logik/rettung.js';

const EVENT = 'idlechurch_event_weihnachten-2026';
const NAMEN = {
  idlechurch_dauerhaft: 'Aktueller Spielstand',
  idlechurch_sicherung: 'Sicherungskopie',
  idlechurch_vor_wolke: 'Kopie vor der letzten Übernahme aus dem Konto',
  idlechurch_kaputt: 'Aufgehobener beschädigter Stand',
  idlechurch_rettung_vorher: 'Stand vor der letzten Rettung',
};
// ab 0.54.0: Tagessicherungen haben den Schlüssel idlechurch_tage#JJJJ-MM-TT
function name(key) {
  const m = /^idlechurch_tage#(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  return m ? `Tagessicherung vom ${m[3]}.${m[2]}.${m[1]}` : NAMEN[key] || key;
}
const STIL = `
#rettung { position: fixed; top: 0; right: 0; bottom: 0; left: 0; z-index: 99999; overflow: auto; -webkit-overflow-scrolling: touch;
  background: #f7eedb; color: #3a2a1e; font-family: system-ui, sans-serif; font-size: 16px; text-align: left;
  padding: calc(16px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom)); box-sizing: border-box; }
#rettung .r-innen { max-width: 480px; margin: 0 auto; }
#rettung h1 { font-size: 22px; margin: 8px 0; }
#rettung p { line-height: 1.4; margin: 10px 0; }
#rettung .stand { background: #fffaf0; border: 2px solid #3a2a1e; border-radius: 14px; padding: 12px; margin: 12px 0; }
#rettung .stand b { font-size: 17px; }
#rettung .stand.aktuell { border-color: #8fb87a; border-width: 3px; }
#rettung .stand.besser { border-color: #c98a5a; border-width: 3px; }
#rettung .werte { margin: 6px 0 10px; font-size: 15px; line-height: 1.4; }
#rettung button { font: inherit; font-weight: 700; padding: 10px 14px; border-radius: 12px; border: 2px solid #3a2a1e; background: #f2c14e; color: #3a2a1e; width: 100%; }
#rettung button.leise { background: #eadfc8; margin-top: 8px; }
#rettung .leer, #rettung .ok { font-weight: 700; padding: 12px; border-radius: 12px; background: #eadfc8; }
#rettung .ok { background: #dcebcf; }`;

const lesen = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const obj = (w) => !!w && typeof w === 'object' && !Array.isArray(w);
const zahl = (w) => (Number.isFinite(Number(w)) ? Math.floor(Number(w)) : 0);
const gross = (n) => n.toLocaleString('de-DE');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function werte(s) {
  const d = s.dauerhaft;
  const karten = Object.values(obj(d.karten) ? d.karten : {}).filter((k) => k && k.frei).length;
  const figuren = Object.keys(obj(d.mitarbeiter) ? d.mitarbeiter : {}).length;
  const voegel = Array.isArray(d.voegel) ? d.voegel.length : 0;
  const zeit = s.zuletzt ? new Date(s.zuletzt).toLocaleString('de-DE') : 'unbekannt';
  return `Prestige <b>${gross(zahl(d.prestige))}</b> · Segen ${gross(zahl(d.segen))}<br>Ministry-Karten ${karten} · Charaktere ${figuren} · Vögel ${voegel}<br>Zuletzt gespeichert: ${esc(zeit)}`;
}

// zumSpiel() = was „Zurück zum Spiel“ tut (eigene Seite: zum Spiel wechseln; im Spiel eingeblendet: neu laden)
export function rettungZeigen(zumSpiel, automatisch = false) {
  if (!document.getElementById('rettung-stil')) {
    const st = document.createElement('style'); st.id = 'rettung-stil'; st.textContent = STIL; document.head.appendChild(st);
  }
  let wurzel = document.getElementById('rettung');
  if (!wurzel) { wurzel = document.createElement('div'); wurzel.id = 'rettung'; document.body.appendChild(wurzel); }

  function zeichnen(meldung) {
    const liste = standKopien();
    const jetzt = zahl(liste.find((s) => s.aktuell)?.dauerhaft.prestige);
    const ev = lesen(EVENT);
    let html = '<div class="r-innen"><h1>Spielstand retten</h1>'
      + (automatisch ? '<p><b>Auf diesem Gerät liegt ein Spielstand mit mehr Prestige als dein aktueller.</b></p>' : '')
      + '<p>Hier siehst du alle Spielstände, die auf <b>diesem Gerät</b> gespeichert sind. Bitte mach einen Screenshot, bevor du etwas antippst.</p>'
      + (meldung ? `<p class="ok">${esc(meldung)}</p>` : '');
    if (!liste.length) html += '<p class="leer">Auf diesem Gerät ist kein Spielstand gespeichert. Falls du sonst über das App-Symbol spielst: Dort liegt ein eigener Speicher.</p>';
    liste.forEach((s, i) => {
      const besser = !s.aktuell && obj(s.lauf) && zahl(s.dauerhaft.prestige) > jetzt;
      html += `<div class="stand${s.aktuell ? ' aktuell' : besser ? ' besser' : ''}"><b>${esc(name(s.key))}</b><div class="werte">${werte(s)}</div>`
        + (s.aktuell ? '' : obj(s.lauf) ? `<button data-nr="${i}">Diesen Stand wiederherstellen</button>` : 'Unvollständig (kein Durchlauf gespeichert)') + '</div>';
    });
    if (obj(ev) && obj(ev.event)) html += `<div class="stand"><b>Weihnachts-Event</b><div class="werte">Gesammelte Sterne: ${gross(zahl(ev.event.gesammelt))}</div></div>`;
    html += '<button class="leise" data-zurueck="1">Zurück zum Spiel</button></div>';
    wurzel.innerHTML = html;
    wurzel.onclick = (e) => {
      if (e.target.closest('[data-zurueck]')) { rettungGesehen(); zumSpiel(); return; }
      const b = e.target.closest('[data-nr]');
      const s = b && liste[Number(b.dataset.nr)];
      if (!s || !confirm('Diesen Stand wiederherstellen? Der aktuelle Stand wird als Kopie aufgehoben.')) return;
      zeichnen(kopieWiederherstellen(s)
        ? 'Wiederhergestellt. Tippe unten auf „Zurück zum Spiel“. Fragt das Spiel nach dem Spielstand, wähle „Dieses Gerät“.'
        : 'Das hat nicht geklappt (Speicher voll oder gesperrt).');
    };
  }
  zeichnen('');
}

// eigene Seite (rettung/index.html): sofort zeigen
if (document.documentElement.dataset.rettung === 'seite') rettungZeigen(() => { location.href = '../'; });
