// Die Ministry-Karte: öffnet sich beim Antippen eines Gebäudes.
// Hier verbessert man ein Ministry einzeln (kostet Segen, bleibt bei Prestige).
import { formatZahl, formatDauer } from '../core/zahlen.js';
import {
  ertragProZyklus, zyklusDauer, ertragProSekunde, naechsterMeilenstein, vorherigerMeilenstein,
} from '../core/formeln.js';
import { kartenPreis } from '../core/spiel.js';

function zeitText(sek) {
  return sek < 60 ? sek.toFixed(1).replace('.', ',') + ' s' : formatDauer(sek);
}

const ARTEN = [
  { art: 'mitarbeiter', icon: '🙋', titel: 'Mitarbeiter', text: 'Läuft automatisch, auch offline' },
  { art: 'ausstattung', icon: '🎁', titel: 'Ausstattung', text: 'Mehr Spenden pro Zyklus' },
  { art: 'tempo', icon: '⚡', titel: 'Tempo', text: 'Kürzere Zyklen' },
];

let offen = null; // { ministry, ebene, aktualisieren }

export function ministryKarteOeffnen(ebene, ministry, zustand, aktionen) {
  schliessen();
  const hg = document.createElement('div');
  hg.className = 'hintergrund';
  hg.addEventListener('click', schliessen);

  const blatt = document.createElement('div');
  blatt.className = 'blatt';
  blatt.style.setProperty('--farbe', ministry.farbe);
  blatt.addEventListener('click', (e) => {
    const knopf = e.target.closest('[data-art]');
    if (knopf && !knopf.disabled) aktionen.karteVerbessern(ministry, knopf.dataset.art);
    if (e.target.closest('.schliessen')) schliessen();
  });

  ebene.append(hg, blatt);
  offen = { ministry, hg, blatt, zustand, zuletztHtml: '' };
  ministryKarteAktualisieren();
}

export function schliessen() {
  if (!offen) return;
  offen.hg.remove();
  offen.blatt.remove();
  offen = null;
}

function punkte(anzahl, an) {
  let s = '<div class="punkte">';
  for (let i = 0; i < anzahl; i++) s += `<i class="${i < an ? 'an' : ''}"></i>`;
  return s + '</div>';
}

export function ministryKarteAktualisieren() {
  if (!offen) return;
  const { ministry: m, zustand } = offen;
  const l = zustand.lauf.ministries[m.id];
  const k = zustand.dauerhaft.karten[m.id];
  const stufe = l.stufe;

  const naechster = naechsterMeilenstein(stufe);
  const vorheriger = vorherigerMeilenstein(stufe);
  const anteil = Math.max(0, Math.min(1, (stufe - vorheriger) / (naechster - vorheriger)));

  let upgrades = '';
  for (const u of ARTEN) {
    const kosten = kartenPreis(m, k, u.art);
    const fertig = kosten === null;
    const genug = !fertig && zustand.dauerhaft.segen >= kosten;
    const fortschritt = u.art === 'mitarbeiter'
      ? (k.mitarbeiter ? '<span>Eingestellt</span>' : '')
      : punkte(m.karte[u.art].length, k[u.art] || 0);
    upgrades += `
      <div class="upgrade">
        <span class="u-icon">${u.icon}</span>
        <div class="u-text"><b>${u.titel}</b><span>${u.text}</span>${fortschritt}</div>
        <button class="segen-knopf ${fertig ? 'fertig' : ''}" data-art="${u.art}" ${fertig || !genug ? 'disabled' : ''}>
          ${fertig ? '✓' : '✨ ' + formatZahl(kosten)}
        </button>
      </div>`;
  }

  const html = `
    <div class="karte-kopf">
      <div class="karte-icon">${m.icon}</div>
      <div>
        <h2 class="karte-titel">${m.name}</h2>
        <div class="karte-unter">Ministry Stufe ${m.stufe} · ${stufe > 0 ? 'Stufe ' + stufe : 'Noch nicht gebaut'}</div>
      </div>
      <button class="schliessen" aria-label="Schließen">✕</button>
    </div>
    <div class="werte">
      <div class="wert-box"><span>Spenden pro Zyklus</span><b>🪙 ${formatZahl(ertragProZyklus(m, Math.max(stufe, 1), k))}</b></div>
      <div class="wert-box"><span>Zyklus</span><b>${zeitText(zyklusDauer(m, k))}</b></div>
      <div class="wert-box"><span>Spenden pro Sekunde</span><b>🪙 ${formatZahl(ertragProSekunde(m, Math.max(stufe, 1), k))}</b></div>
      <div class="wert-box"><span>Nächster Meilenstein</span><b>Stufe ${naechster}</b>
        <div class="balken"><div style="width:${Math.round(anteil * 100)}%"></div></div></div>
    </div>
    <div class="upgrades"><h3>Verbessern</h3>${upgrades}</div>`;

  if (html !== offen.zuletztHtml) {
    offen.zuletztHtml = html;
    offen.blatt.innerHTML = html;
  }
}
