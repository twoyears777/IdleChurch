// Die Spielwelt (Karte zum Scrollen): Weg, Ministries als Gebäude, Ladekreis, Kauf-Schilder.
import { formatZahl } from '../core/zahlen.js';
import { ertragProZyklus, zyklusDauer, preis, maxKaufbar } from '../core/formeln.js';

const PLATZ = 370;       // Höhe pro Ministry in px
const OBEN_FREI = 140;   // Platz über dem obersten Ministry
const RING = 2 * Math.PI * 29;

function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html !== undefined) e.innerHTML = html;
  return e;
}

function setzen(e, text) {
  if (e._text !== text) { e._text = text; e.textContent = text; }
}

export function karteBauen(container, welt, ministries, aktionen) {
  const breite = container.clientWidth || 390;
  const hoehe = Math.max(welt.clientHeight, ministries.length * PLATZ + OBEN_FREI);
  container.innerHTML = '';
  container.style.height = hoehe + 'px';

  // Positionen: Stufe 1 unten, abwechselnd links/rechts
  const punkte = ministries.map((m, i) => {
    const links = i % 2 === 0;
    const y = hoehe - (i + 1) * PLATZ + 40;
    const x = links ? breite * 0.04 + 95 : breite * 0.96 - 95;
    return { m, i, links, y, x };
  });

  // Weg (gewundener Pfad durch alle Gebäude)
  const pfad = [`M ${breite * 0.5} ${hoehe + 20}`];
  let vorher = { x: breite * 0.5, y: hoehe + 20 };
  for (const p of punkte) {
    const ziel = { x: p.links ? breite * 0.62 : breite * 0.38, y: p.y + 230 };
    const mitteY = (vorher.y + ziel.y) / 2;
    pfad.push(`C ${vorher.x} ${mitteY}, ${ziel.x} ${mitteY}, ${ziel.x} ${ziel.y}`);
    vorher = ziel;
  }
  pfad.push(`C ${vorher.x} ${vorher.y - 120}, ${breite * 0.5} ${vorher.y - 120}, ${breite * 0.5} -20`);
  const svg = `<svg class="weg" viewBox="0 0 ${breite} ${hoehe}" preserveAspectRatio="none">
    <path d="${pfad.join(' ')}" fill="none" stroke="#c9b27e" stroke-width="64" stroke-linecap="round"/>
    <path d="${pfad.join(' ')}" fill="none" stroke="#e9d6a8" stroke-width="52" stroke-linecap="round"/>
    <path d="${pfad.join(' ')}" fill="none" stroke="#f3e5c0" stroke-width="10" stroke-dasharray="2 26" stroke-linecap="round"/>
  </svg>`;
  container.insertAdjacentHTML('beforeend', svg);

  // Deko (Bäume, Büsche), fest verteilt
  const deko = ['🌳', '🌲', '🌳', '🌿', '🌲', '🌼', '🌳', '🌲'];
  for (let y = 60, n = 0; y < hoehe - 40; y += 170, n++) {
    const d = el('span', 'deko', deko[n % deko.length]);
    const seiteLinks = n % 2 === 1;
    d.style.top = y + 'px';
    d.style.left = seiteLinks ? (6 + (n * 13) % 20) + 'px' : `calc(100% - ${48 + (n * 17) % 24}px)`;
    container.appendChild(d);
  }

  const ansichten = new Map();

  for (const p of punkte) {
    const { m } = p;
    const box = el('div', 'ministry ' + (p.links ? 'links' : 'rechts'));
    box.style.top = p.y + 'px';
    box.style.setProperty('--farbe', m.farbe);

    const rund = el('button', 'knopf-rund', `
      <svg viewBox="0 0 66 66"><circle class="ring-hg" cx="33" cy="33" r="29"/>
      <circle class="ring" cx="33" cy="33" r="29" stroke-dasharray="${RING}" stroke-dashoffset="${RING}"/></svg>
      <span>${m.icon}</span>`);
    rund.setAttribute('aria-label', m.name + ' starten');
    rund.addEventListener('click', () => aktionen.starten(m));

    const ertrag = el('div', 'ertrag-schild');

    const gebaeude = el('button', 'gebaeude', `<span class="g-icon">${m.icon}</span><span class="g-name">${m.name}</span>`);
    const stufe = el('span', 'stufe-schild');
    gebaeude.appendChild(stufe);
    gebaeude.addEventListener('click', () => aktionen.karteOeffnen(m));

    const kauf = el('div', 'kauf');
    const eins = el('button', 'kauf-knopf', '<span class="k-oben">+1</span><span class="k-preis"></span>');
    const max = el('button', 'kauf-knopf', '<span class="k-oben">MAX</span><span class="k-preis"></span>');
    const bauen = el('button', 'kauf-knopf bauen', '<span class="k-oben">BAUEN!</span><span class="k-preis"></span>');
    eins.addEventListener('click', () => aktionen.kaufen(m, 1));
    max.addEventListener('click', () => aktionen.kaufen(m, 'max'));
    bauen.addEventListener('click', () => aktionen.freischalten(m));
    kauf.append(eins, max, bauen);

    box.append(rund, ertrag, gebaeude, kauf);
    container.appendChild(box);

    ansichten.set(m.id, {
      box, rund, ring: rund.querySelector('.ring'), ertrag, gebaeude, stufe,
      eins, einsPreis: eins.querySelector('.k-preis'),
      max, maxPreis: max.querySelector('.k-preis'),
      bauen, bauenPreis: bauen.querySelector('.k-preis'),
    });
  }

  // Am Anfang ganz nach unten scrollen (Bibelstufe sichtbar)
  welt.scrollTop = hoehe;
  return ansichten;
}

export function karteAktualisieren(ansichten, zustand, ministries) {
  const spenden = zustand.lauf.spenden;
  for (const m of ministries) {
    const a = ansichten.get(m.id);
    if (!a) continue;
    const l = zustand.lauf.ministries[m.id];
    const k = zustand.dauerhaft.karten[m.id];
    const gebaut = l.stufe > 0;

    a.gebaeude.classList.toggle('gesperrt', !gebaut);
    a.rund.style.visibility = gebaut ? 'visible' : 'hidden';
    a.ertrag.style.visibility = gebaut ? 'visible' : 'hidden';
    a.eins.hidden = !gebaut;
    a.max.hidden = !gebaut;
    a.bauen.hidden = gebaut;

    if (!gebaut) {
      setzen(a.stufe, 'Noch nicht gebaut');
      setzen(a.bauenPreis, '🪙 ' + formatZahl(m.freischaltKosten));
      a.bauen.disabled = spenden < m.freischaltKosten;
      continue;
    }

    const dauer = zyklusDauer(m, k);
    const anteil = l.laeuft ? Math.min(1, l.fortschritt / dauer) : 0;
    a.ring.style.strokeDashoffset = String(RING * (1 - anteil));
    a.rund.classList.toggle('wartet', !l.laeuft && !k.mitarbeiter);

    setzen(a.ertrag, '🪙 ' + formatZahl(ertragProZyklus(m, l.stufe, k)));
    setzen(a.stufe, 'Stufe ' + l.stufe);

    const p1 = preis(m, l.stufe, 1);
    setzen(a.einsPreis, '🪙 ' + formatZahl(p1));
    a.eins.disabled = spenden < p1;

    const n = maxKaufbar(m, l.stufe, spenden);
    setzen(a.maxPreis, n > 0 ? '+' + n : '–');
    a.max.disabled = n <= 0;
  }
}

// Kleine fliegende Zahl über einem Ministry
export function zahlFliegen(ansichten, id, text) {
  const a = ansichten.get(id);
  if (!a) return;
  const f = el('div', 'flug', text);
  f.style.left = '50%';
  f.style.top = '-56px';
  a.box.appendChild(f);
  setTimeout(() => f.remove(), 1200);
}
