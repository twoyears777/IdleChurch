// Hilfsseite „Spielstand retten“ (ab 0.52.2, Wunsch Lukas 06.12.2026, Meldung Till67). Kein Teil des Spiels:
// liest nur localStorage dieses Geräts, zeigt jede Kopie mit Eckdaten, stellt auf Wunsch eine wieder her.
// Der bisherige Stand wird vorher nach idlechurch_rettung_vorher kopiert. Sendet nichts ins Netz.
(function () {
  const EVENT = 'idlechurch_event_weihnachten-2026';
  const NAMEN = {
    idlechurch_dauerhaft: 'Aktueller Spielstand',
    idlechurch_sicherung: 'Sicherungskopie',
    idlechurch_vor_wolke: 'Kopie vor der letzten Übernahme aus dem Konto',
    idlechurch_kaputt: 'Aufgehobener beschädigter Stand',
    idlechurch_rettung_vorher: 'Stand vor der letzten Rettung',
  };
  const lesen = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const obj = (w) => !!w && typeof w === 'object' && !Array.isArray(w);
  const zahl = (w) => (Number.isFinite(Number(w)) ? Math.floor(Number(w)) : 0);
  const gross = (n) => n.toLocaleString('de-DE');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function staende() {
    const liste = [];
    const d = lesen('idlechurch_dauerhaft'), l = lesen('idlechurch_lauf');
    if (obj(d)) liste.push({ key: 'idlechurch_dauerhaft', lauf: l, dauerhaft: d, zuletzt: zahl(lesen('idlechurch_zuletzt')), aktuell: true });
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('idlechurch_') || key === 'idlechurch_dauerhaft' || key === 'idlechurch_lauf') continue;
      const w = lesen(key);
      if (obj(w) && obj(w.dauerhaft) && !obj(w.event)) liste.push({ key, lauf: w.lauf, dauerhaft: w.dauerhaft, zuletzt: zahl(w.zuletzt), aktuell: false });
    }
    return liste;
  }

  function werte(s) {
    const d = s.dauerhaft;
    const karten = Object.values(obj(d.karten) ? d.karten : {}).filter((k) => k && k.frei).length;
    const figuren = Object.keys(obj(d.mitarbeiter) ? d.mitarbeiter : {}).length;
    const voegel = Array.isArray(d.voegel) ? d.voegel.length : 0;
    const zeit = s.zuletzt ? new Date(s.zuletzt).toLocaleString('de-DE') : 'unbekannt';
    return `Prestige <b>${gross(zahl(d.prestige))}</b> · Segen ${gross(zahl(d.segen))}<br>Ministry-Karten ${karten} · Charaktere ${figuren} · Vögel ${voegel}<br>Zuletzt gespeichert: ${esc(zeit)}`;
  }

  function zeichnen(meldung) {
    const liste = staende();
    const ev = lesen(EVENT);
    document.getElementById('meldung').innerHTML = meldung ? `<p class="ok">${esc(meldung)}</p>` : '';
    let html = liste.length ? '' : '<p class="leer">Auf diesem Gerät ist kein Spielstand gespeichert. Falls du sonst über das App-Symbol spielst: Dort liegt ein eigener Speicher.</p>';
    liste.forEach((s, i) => {
      html += `<div class="stand${s.aktuell ? ' aktuell' : ''}"><b>${esc(NAMEN[s.key] || s.key)}</b><div class="werte">${werte(s)}</div>`
        + (s.aktuell ? '' : obj(s.lauf) ? `<button data-nr="${i}">Diesen Stand wiederherstellen</button>` : 'Unvollständig (kein Durchlauf gespeichert)') + '</div>';
    });
    if (obj(ev) && obj(ev.event)) html += `<div class="stand"><b>Weihnachts-Event</b><div class="werte">Gesammelte Sterne: ${gross(zahl(ev.event.gesammelt))}</div></div>`;
    const el = document.getElementById('liste');
    el.innerHTML = html;
    el.onclick = (e) => {
      const b = e.target.closest('[data-nr]');
      const s = b && liste[Number(b.dataset.nr)];
      if (!s || !confirm('Diesen Stand wiederherstellen? Der aktuelle Stand wird als Kopie aufgehoben.')) return;
      try {
        const d = lesen('idlechurch_dauerhaft');
        if (obj(d)) localStorage.setItem('idlechurch_rettung_vorher', JSON.stringify({ lauf: lesen('idlechurch_lauf'), dauerhaft: d, zuletzt: zahl(lesen('idlechurch_zuletzt')) }));
        localStorage.setItem('idlechurch_lauf', JSON.stringify(s.lauf));
        localStorage.setItem('idlechurch_dauerhaft', JSON.stringify(s.dauerhaft));
        localStorage.setItem('idlechurch_zuletzt', JSON.stringify(Date.now())); // neuer als das Konto → wird hochgeladen
        const v = lesen('idlechurch_vor_wolke'); // nicht automatisch zurücktauschen
        if (obj(v)) localStorage.setItem('idlechurch_vor_wolke', JSON.stringify({ ...v, geprueft: true }));
        zeichnen('Wiederhergestellt. Öffne jetzt das Spiel. Fragt es nach dem Spielstand, wähle „Dieses Gerät“.');
      } catch { zeichnen('Das hat nicht geklappt (Speicher voll oder gesperrt).'); }
    };
  }
  zeichnen('');
})();
