// ADMIN – Spieler: Suche, Profil, Tester/Rangliste/Abzeichen/Sperre, Wolken-Sicherungen, Spielstand bearbeiten, Konto löschen.
// Personenbezogene Daten nur hier im Panel (Regel 9), nie in Docs/Repo.
import { admin, adminSpezial, adminSpielsitzungen } from '../server.js';
import { h, leeren, kopf, laedt, leer, hinweis, bestaetigen, aktion, marke, gekuerzt } from './dom.js';
import { datum, seit, zahl, GRUND, spielstandPruefen, standMitWerten, fehlerText, STUFEN, sitzungenAufbereiten, bisText, dauerText, SITZUNG_PAUSE_MIN } from '../logik.js';
import { gehe } from '../haupt.js';

let suche = '';

export async function spielerZeigen(ziel) {
  const feld = h('input', { class: 'feld', type: 'search', placeholder: 'Name suchen …', value: suche, 'aria-label': 'Spieler suchen' });
  const ergebnis = h('div', {}, laedt());
  leeren(ziel, kopf('Spieler'), h('div', { class: 'zeile' }, feld), ergebnis);
  const laden = async () => {
    const liste = await admin('spieler_suchen', { suche });
    leeren(ergebnis, liste.length ? h('table', { class: 'tabelle klickbar' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Name'), h('th', { class: 'zahl' }, 'Prestige'), h('th', {}, 'Zuletzt aktiv'), h('th', {}, 'Konto seit'), h('th', {}, ''))),
      h('tbody', {}, ...liste.map((s) => h('tr', { onclick: () => gehe('spieler/' + s.id) },
        h('td', {}, h('a', { href: `#/spieler/${s.id}` }, s.name)),
        h('td', { class: 'zahl' }, zahl(s.prestige)),
        h('td', { title: datum(s.aktualisiert) }, seit(s.aktualisiert)),
        h('td', { class: 'leise' }, datum(s.erstellt)),
        h('td', {}, s.admin ? marke('Admin', 'admin') : null, s.tester ? marke('Tester', 'tester') : null, s.aus_rangliste ? marke('aus Rangliste', 'aus') : null,
          s.abzeichen ? marke(`Abzeichen ${s.abzeichen}`) : null))))) : leer('Keine Treffer.'),
    h('p', { class: 'leise klein' }, liste.length >= 100 ? 'Die 100 zuletzt aktiven Treffer.' : `${liste.length} Treffer`));
  };
  let uhr = 0;
  feld.addEventListener('input', () => { suche = feld.value.trim(); clearTimeout(uhr); uhr = setTimeout(laden, 250); });
  await laden();
  feld.focus();
}

function schalterKnopf(text, an, fn) {
  const k = h('button', { class: `knopf klein ${an ? '' : 'zweit'}`, 'aria-pressed': String(an) }, text);
  k.addEventListener('click', aktion(k, fn));
  return k;
}

async function ausfuehren(ziel, id, aktionName, daten, okText) {
  const r = await admin(aktionName, { konto: id, ...daten });
  if (r?.ok) { hinweis(okText); await spielerDetailZeigen(ziel, id); } else hinweis(fehlerText(r?.fehler), 'fehler');
  return r;
}

function spielstandBereich(ziel, s) {
  const box = h('div', {});
  const segen = h('input', { class: 'feld', type: 'number', min: 0, step: 'any', value: Number(s.segen) || 0, 'aria-label': 'Segen' });
  const prestige = h('input', { class: 'feld', type: 'number', min: 0, step: 1, value: s.prestige, 'aria-label': 'Prestige' });
  const schnell = h('button', { class: 'knopf klein' }, 'Werte übernehmen');
  schnell.addEventListener('click', aktion(schnell, async () => {
    const r = await admin('spielstand', { konto: s.id });
    if (!r?.spielstand) return hinweis('Kein Spielstand in der Wolke.', 'fehler');
    const neu = standMitWerten(r.spielstand, { segen: Number(segen.value), prestige: Math.floor(Number(prestige.value)) });
    if (!await bestaetigen({ titel: `Spielstand von ${s.name} ändern?`, text: [`Segen ${zahl(r.spielstand.dauerhaft?.segen)} → ${zahl(neu.dauerhaft.segen)}`,
      `Prestige ${zahl(r.spielstand.dauerhaft?.prestige)} → ${zahl(neu.dauerhaft.prestige)}`,
      'Der alte Stand wird vorher gesichert. Geräte übernehmen den neuen Stand beim nächsten Abgleich (spätestens nach ein paar Minuten).'], knopf: 'Ändern', gefahr: true })) return;
    await ausfuehren(ziel, s.id, 'spielstand_setzen', { spielstand: neu }, 'Spielstand geändert');
  }));
  const json = h('button', { class: 'knopf-link klein' }, 'Ganzen Spielstand als JSON bearbeiten');
  json.addEventListener('click', aktion(json, async () => {
    const r = await admin('spielstand', { konto: s.id });
    const text = h('textarea', { class: 'feld code', rows: 18, spellcheck: 'false', value: JSON.stringify(r?.spielstand ?? null, null, 1), 'aria-label': 'Spielstand JSON' });
    const fehler = h('p', { class: 'fehlertext', role: 'alert' });
    const speichern = h('button', { class: 'knopf gefahr' }, 'JSON speichern');
    speichern.addEventListener('click', aktion(speichern, async () => {
      const p = spielstandPruefen(text.value);
      if (p.fehler) { fehler.textContent = p.fehler; return; }
      if (!await bestaetigen({ titel: `Ganzen Spielstand von ${s.name} ersetzen?`, text: ['Der alte Stand wird vorher gesichert (Grund „vor Änderung im Admin-Panel“).'],
        knopf: 'Ersetzen', gefahr: true, eingabe: s.name })) return;
      await ausfuehren(ziel, s.id, 'spielstand_setzen', { spielstand: p.stand }, 'Spielstand ersetzt');
    }));
    leeren(box, text, fehler, h('div', { class: 'zeile' }, speichern, h('button', { class: 'knopf zweit klein', onclick: () => leeren(box) }, 'Schließen')));
  }));
  return h('section', { class: 'karte' }, h('h2', {}, 'Spielstand'),
    h('p', { class: 'leise klein' }, `Wolken-Stand ${s.stand_zeit ? datum(new Date(Number(s.stand_zeit)).toISOString()) : '–'} · Version ${s.version || '–'} · ${zahl(s.karten)} Karten`),
    h('div', { class: 'raster zwei eng' }, h('label', {}, 'Segen', segen), h('label', {}, 'Prestige', prestige)),
    h('div', { class: 'zeile' }, schnell, json),
    h('p', { class: 'leise klein' }, 'Karten schenken geht sicherer über „Meldung schicken“ (kommt beim Spieler mit Belohnungsfenster an).'),
    box);
}

function sicherungenBereich(ziel, s) {
  if (!s.sicherungen.length) return h('section', { class: 'karte' }, h('h2', {}, 'Wolken-Sicherungen'), leer('Keine Sicherungen.'));
  return h('section', { class: 'karte' }, h('h2', {}, `Wolken-Sicherungen (${s.sicherungen.length})`),
    gekuerzt(h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Zeit'), h('th', {}, 'Grund'), h('th', { class: 'zahl' }, 'Prestige'), h('th', { class: 'zahl' }, 'Segen'), h('th', {}, ''))),
      h('tbody', {}, ...s.sicherungen.map((x) => {
        const holen = h('button', { class: 'knopf klein zweit' }, 'Zurückholen');
        holen.addEventListener('click', aktion(holen, async () => {
          if (!await bestaetigen({ titel: 'Sicherung zurückholen?', text: [`${s.name}: Stand vom ${datum(x.erstellt)} (Prestige ${zahl(x.prestige)}, Segen ${zahl(x.segen)}).`,
            `Jetzt: Prestige ${zahl(s.prestige)}, Segen ${zahl(s.segen)}. Der jetzige Stand wird vorher gesichert.`], knopf: 'Zurückholen', gefahr: true })) return;
          await ausfuehren(ziel, s.id, 'sicherung_zurueckholen', { sicherung: x.id }, 'Sicherung zurückgeholt');
        }));
        const ansehen = h('button', { class: 'knopf-link klein' }, 'JSON');
        ansehen.addEventListener('click', aktion(ansehen, async () => {
          const r = await admin('spielstand', { konto: s.id, sicherung: x.id });
          await bestaetigen({ titel: `Sicherung vom ${datum(x.erstellt)}`, text: h('pre', { class: 'code-block' }, JSON.stringify(r?.spielstand, null, 1)), knopf: 'Schließen' });
        }));
        return h('tr', {}, h('td', {}, datum(x.erstellt)), h('td', { class: 'klein' }, GRUND[x.grund] || x.grund),
          h('td', { class: 'zahl' }, zahl(x.prestige)), h('td', { class: 'zahl' }, zahl(x.segen)), h('td', { class: 'zeile' }, ansehen, holen));
      })))));
}

// ab 0.87.0 (Wunsch Lukas 10.12.2026): Spezial-Tester – Rolle zuweisen und einzelne Schalter freigeben (z. B. Multiplayer).
// Eine Freigabe wirkt, solange der Schalter auf „Nur Tester“ steht; „An“ = alle, „Aus“ = niemand.
async function spezialAusfuehren(ziel, id, aktionName, daten, okText) {
  const r = await adminSpezial(aktionName, { konto: id, ...daten });
  if (r?.ok) { hinweis(okText); await spielerDetailZeigen(ziel, id); } else hinweis(fehlerText(r?.fehler), 'fehler');
  return r;
}

function spezialBereich(ziel, s, spezial, schalter) {
  const titel = h('h2', {}, 'Spezial-Tester');
  if (!spezial) {
    const k = h('button', { class: 'knopf klein' }, 'Zum Spezial-Tester machen');
    k.addEventListener('click', aktion(k, () => spezialAusfuehren(ziel, s.id, 'rolle_setzen', { an: true }, `${s.name} ist jetzt Spezial-Tester`)));
    return h('section', { class: 'karte' }, titel,
      h('p', { class: 'leise' }, 'Spezial-Tester sehen nur die Funktionen, die du ihnen hier einzeln freigibst (Schalter auf „Nur Tester“).'), k);
  }
  const weg = h('button', { class: 'knopf klein zweit' }, 'Rolle entfernen');
  weg.addEventListener('click', aktion(weg, async () => {
    if (!await bestaetigen({ titel: `${s.name}: Spezial-Tester entfernen?`, text: `Alle ${spezial.freigaben.length} Freigaben werden gelöscht.`, knopf: 'Entfernen', gefahr: true })) return;
    await spezialAusfuehren(ziel, s.id, 'rolle_setzen', { an: false }, 'Kein Spezial-Tester mehr');
  }));
  const frei = new Set(spezial.freigaben);
  const stufeText = (st) => STUFEN.find((x) => x.id === st)?.text || st;
  const zeilen = schalter.filter((x) => x.name !== 'admin').map((x) => {
    const haken = h('input', { type: 'checkbox', checked: frei.has(x.name), 'aria-label': `${x.notiz || x.name} freigeben` });
    haken.addEventListener('change', aktion(haken, async () => {
      const an = haken.checked;
      let r = null;
      try { r = await adminSpezial('freigabe_setzen', { konto: s.id, name: x.name, an }); } catch (e) { haken.checked = !an; throw e; }
      if (r?.ok) hinweis(`${x.notiz || x.name}: ${an ? 'freigegeben' : 'nicht mehr freigegeben'}`);
      else { haken.checked = !an; hinweis(fehlerText(r?.fehler), 'fehler'); }
    }));
    return h('tr', {}, h('td', {}, h('label', { class: 'radio' }, haken, h('span', {}, h('strong', {}, x.notiz || x.name), ' ', h('code', { class: 'leise klein' }, x.name)))),
      h('td', {}, marke(stufeText(x.stufe), x.stufe)));
  });
  return h('section', { class: 'karte' }, h('div', { class: 'zeile zwischen' }, titel, weg),
    h('p', { class: 'leise klein' }, 'Haken = dieses Konto sieht die Funktion, solange ihr Schalter auf „Nur Tester“ steht. Wirkt im Spiel nach dem nächsten Öffnen der App.'),
    s.tester ? h('p', { class: 'leise klein' }, 'Ist auch normaler Tester – sieht damit ohnehin alles auf „Nur Tester“.') : null,
    h('table', { class: 'tabelle' }, h('thead', {}, h('tr', {}, h('th', {}, 'Freigegeben'), h('th', {}, 'Schalter steht auf'))), h('tbody', {}, ...zeilen)));
}

// ab 1.9.0: Spielsitzungen (Server: neue Sitzung nach 15 Min. Pause, 30 je Konto) + angemeldete Geräte
function sitzungenBereich(daten) {
  const titel = h('h2', {}, 'Spielsitzungen');
  if (!daten || daten.fehler) return h('section', { class: 'karte' }, titel, leer('Konnte nicht geladen werden.'));
  const { zeilen, summeMin } = sitzungenAufbereiten(daten.sitzungen);
  const geraete = Array.isArray(daten.geraete) ? daten.geraete : [];
  const dauer = (min) => (min < 1 ? '< 1 Min.' : dauerText(min));
  return h('section', { class: 'karte' }, titel,
    h('p', { class: 'leise klein' }, `Neue Sitzung nach ${SITZUNG_PAUSE_MIN} Min. Pause, die letzten 30. Ende = letzter Kontakt mit dem Server (ca. jede Minute beim Spielen). Gerät = Nummer aus der Liste unten, „–“ = inzwischen abgemeldet. Erfasst ab 1.9.0.`),
    zeilen.length ? gekuerzt(h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Start'), h('th', {}, 'Bis'), h('th', { class: 'zahl' }, 'Dauer'), h('th', { class: 'zahl' }, 'Gerät'))),
      h('tbody', {}, ...zeilen.map((z) => h('tr', {},
        h('td', {}, datum(z.start)),
        h('td', {}, z.laeuft ? marke('läuft', 'tester') : bisText(z.start, z.ende)),
        h('td', { class: 'zahl eng' }, dauer(z.dauerMin)),
        h('td', { class: 'leise zahl' }, z.geraet)))))) : leer('Noch keine erfasst.'),
    zeilen.length ? h('p', { class: 'leise klein' }, `${zeilen.length} Sitzungen · zusammen ${dauer(summeMin)}`) : null,
    h('h3', {}, 'Angemeldete Geräte'),
    geraete.length ? gekuerzt(h('table', { class: 'tabelle' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Gerät'), h('th', {}, 'Angemeldet seit'), h('th', {}, 'Zuletzt aktiv'))),
      h('tbody', {}, ...geraete.map((g) => h('tr', {},
        h('td', { class: 'eng' }, `Gerät ${g.nr}`), h('td', {}, datum(g.erstellt)), h('td', { title: datum(g.zuletzt) }, seit(g.zuletzt))))))) : leer('Keins.'));
}

export async function spielerDetailZeigen(ziel, id) {
  leeren(ziel, kopf('Spieler'), laedt());
  const [s, spezialListe, schalter, sitzungen] = await Promise.all([admin('spieler', { konto: id }), adminSpezial('liste'), admin('schalter'),
    adminSpielsitzungen(id).catch((e) => { if (e?.message === 'sitzung') throw e; return null; })]);
  if (!s || s.fehler) { leeren(ziel, kopf('Spieler'), leer(fehlerText(s?.fehler || 'nicht_gefunden'))); return; }
  const spezial = Array.isArray(spezialListe) ? spezialListe.find((x) => x.id === id) || null : null; // ab 0.87.0
  const gesperrt = (s.gesperrt_bis && Date.parse(s.gesperrt_bis) > Date.now()) || s.sperren_geraete > 0;

  const abzeichen = h('input', { class: 'feld kurz', value: s.abzeichen || '', maxlength: 20, pattern: '[A-Za-z0-9-]{0,20}', 'aria-label': 'Abzeichen' });
  const abzKnopf = h('button', { class: 'knopf klein zweit' }, 'Setzen');
  abzKnopf.addEventListener('click', aktion(abzKnopf, () => ausfuehren(ziel, id, 'abzeichen_setzen', { abzeichen: abzeichen.value.trim() }, 'Abzeichen gesetzt')));
  const sperre = h('button', { class: 'knopf klein' }, 'Login-Sperre lösen');
  sperre.addEventListener('click', aktion(sperre, () => ausfuehren(ziel, id, 'sperre_loesen', {}, 'Sperre gelöst')));
  const loeschen = h('button', { class: 'knopf gefahr' }, 'Konto löschen');
  loeschen.addEventListener('click', aktion(loeschen, async () => {
    if (!await bestaetigen({ titel: `Konto „${s.name}“ endgültig löschen?`, text: ['Spielstand, Sicherungen, Feedback, Meldungen und Event-Sterne werden gelöscht. Das kann nicht rückgängig gemacht werden.'],
      knopf: 'Endgültig löschen', gefahr: true, eingabe: s.name })) return;
    const r = await admin('konto_loeschen', { konto: id, bestaetigung: s.name });
    if (r?.ok) { hinweis(`Konto ${s.name} gelöscht`); gehe('spieler'); } else hinweis(fehlerText(r?.fehler), 'fehler');
  }));

  leeren(ziel,
    h('a', { href: '#/spieler', class: 'zurueck' }, '← Alle Spieler'),
    kopf(s.name, s.admin ? marke('Admin', 'admin') : null, s.tester ? marke('Tester', 'tester') : null, spezial ? marke('Spezial-Tester', 'spezial') : null, s.aus_rangliste ? marke('aus Rangliste', 'aus') : null,
      gesperrt ? marke('Login gesperrt', 'aus') : null),
    h('div', { class: 'kacheln' },
      h('div', { class: 'kachel' }, h('span', { class: 'kachel-wert' }, zahl(s.prestige)), h('span', { class: 'kachel-titel' }, 'Prestige')),
      h('div', { class: 'kachel' }, h('span', { class: 'kachel-wert' }, zahl(Math.floor(Number(s.segen) || 0))), h('span', { class: 'kachel-titel' }, 'Segen')),
      h('div', { class: 'kachel' }, h('span', { class: 'kachel-wert klein' }, seit(s.aktualisiert)), h('span', { class: 'kachel-titel' }, 'zuletzt aktiv')),
      h('div', { class: 'kachel' }, h('span', { class: 'kachel-wert' }, zahl(s.geraete)), h('span', { class: 'kachel-titel' }, 'angemeldete Geräte')),
      h('div', { class: 'kachel' }, h('span', { class: 'kachel-wert klein' }, datum(s.erstellt)), h('span', { class: 'kachel-titel' }, 'Konto seit'))),
    h('section', { class: 'karte' }, h('h2', {}, 'Aktionen'),
      h('div', { class: 'zeile umbruch' },
        schalterKnopf(s.tester ? 'Tester ✓' : 'Tester machen', s.tester, () => ausfuehren(ziel, id, 'tester_setzen', { an: !s.tester }, s.tester ? 'Kein Tester mehr' : 'Ist jetzt Tester')),
        schalterKnopf(s.aus_rangliste ? 'Wieder in Rangliste' : 'Aus Rangliste nehmen', false, () => ausfuehren(ziel, id, 'rangliste_setzen', { aus: !s.aus_rangliste },
          s.aus_rangliste ? 'Wieder in der Rangliste' : 'Aus der Rangliste genommen')),
        h('label', { class: 'zeile' }, 'Abzeichen', abzeichen, abzKnopf),
        gesperrt ? sperre : null,
        h('button', { class: 'knopf klein', onclick: () => gehe('meldungen', { konten: [{ id: s.id, name: s.name }] }) }, 'Meldung / Geschenk schicken'))),
    spezialBereich(ziel, s, spezial, Array.isArray(schalter) ? schalter : []),
    h('div', { class: 'raster zwei gleich' }, spielstandBereich(ziel, s), sicherungenBereich(ziel, s)),
    sitzungenBereich(sitzungen),
    h('div', { class: 'raster drei gleich' },
      h('section', { class: 'karte' }, h('h2', {}, 'Event-Sterne'),
        s.events.length ? gekuerzt(h('ul', { class: 'liste' }, ...s.events.map((e) => {
          const k = h('button', { class: 'knopf-link klein gefahr' }, 'löschen');
          k.addEventListener('click', aktion(k, async () => {
            if (!await bestaetigen({ titel: 'Event-Sterne löschen?', text: `${s.name} · ${e.event}: ${zahl(e.sterne)} Sterne`, knopf: 'Löschen', gefahr: true })) return;
            await ausfuehren(ziel, id, 'event_sterne_loeschen', { event: e.event }, 'Sterne gelöscht');
          }));
          return h('li', {}, h('span', {}, e.event), h('span', { class: 'zahl' }, `${zahl(Math.floor(e.sterne))} ★`), k);
        }))) : leer('Keine.')),
      h('section', { class: 'karte' }, h('h2', {}, 'Feedback'),
        s.feedback.length ? gekuerzt(h('ul', { class: 'liste' }, ...s.feedback.map((f) => h('li', { class: 'block' }, marke(f.art === 'bug' ? 'Bug' : 'Wunsch', f.art), ' ',
          h('span', { class: 'leise klein' }, datum(f.erstellt)), f.erledigt ? ' ✓' : '', h('p', { class: 'auszug' }, f.text))))) : leer('Keins.')),
      h('section', { class: 'karte' }, h('h2', {}, 'Meldungen'),
        s.meldungen.length ? gekuerzt(h('ul', { class: 'liste' }, ...s.meldungen.map((m) => h('li', {}, h('span', {}, m.titel),
          h('span', { class: 'leise klein' }, m.gesehen ? (m.antwort ? `Antwort: ${m.antwort}` : 'gesehen') : 'ungelesen'))))) : leer('Keine.'))),
    s.admin ? null : h('section', { class: 'karte gefahrenzone' }, h('h2', {}, 'Gefahrenzone'), h('p', { class: 'leise' }, 'Konto mit allen Daten löschen.'), loeschen));
}
