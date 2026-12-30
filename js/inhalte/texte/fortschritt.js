// INHALT: Texte – Spenden-Übersicht, Prestige, Prüfungen und Gaben.
// Teil von TEXTE (js/inhalte/texte.js). Nur hier Texte ändern, nirgends sonst.
import { REGELN } from '../regeln.js';
import { komma, komma1, dauerText, prozentPlus, prozentBetrag } from './hilfen.js';


export const TEXTE_FORTSCHRITT = {
  spendenUebersicht: {
    titel: 'Spenden pro Sekunde',
    gesamt: 'Zusammen',
    stufe: (n) => `Stufe ${n}`,
    platzBonus: (x) => `Platz-Bonus ×${x}`, // ab 0.9.0-5
    anteil: (prozent) => `${prozent} %`,
    leer: 'Noch kein Ministry automatisiert',
    schliessen: 'Schließen',
  },

  // ab 0.97.0 (Wunsch Spieler + Lukas, Schalter „uebersicht“): „Dein Durchlauf“ statt „Spenden pro Sekunde“, 3 Reiter. Texte Vorschlag Claude.
  // Zahlen kommen schon formatiert aus der Ansicht (js/ansicht/format.js), nur die Wörter stehen hier.
  uebersicht: {
    titel: 'Dein Durchlauf',
    schliessen: 'Schließen',
    mal: (f) => `×${f}`,
    prozent: (p) => `${komma(p)} %`,
    stunden: (h) => `${komma(h)} h`,
    reiter: { durchlauf: 'Durchlauf', boni: 'Boni', offline: 'Offline' },
    // Reiter „Durchlauf“
    durchlauf: {
      prestiges: 'Bisherige Prestiges',
      dauer: 'Dieser Durchlauf läuft seit',
      spendenSek: 'Spenden pro Sekunde',
      prestigeTitel: 'Bis zum nächsten Prestige',
      prestigeNoch: (platz, stufe, ziel) => `Platz ${platz}: Stufe ${stufe} von ${ziel}`,
      prestigeKeinPlatz: 'Noch kein Ministry im Durchlauf',
      prestigeBereit: 'Du kannst Prestige machen!',
      belohnungTitel: 'Beim nächsten Prestige',
      segen: 'Segen',
      karten: 'Karten',
      pruefungenTitel: 'Prüfungen in diesem Durchlauf',
      keinePruefungen: 'Keine Prüfungen',
      gabenTitel: 'Aktive Gaben',
      keineGaben: 'Noch keine Gabe aktiv',
    },
    // Reiter „Boni“
    boni: {
      spendenTitel: 'Spenden – alle Ministries',
      tempoTitel: 'Tempo – alle Ministries',
      gesamt: 'Zusammen',
      keine: 'Noch keine Boni',
      gabe: (ministry) => `Gabe: ${ministry}`,
      familie: 'Familien-Bonus',
      art: { alle: '', ohne: 'Bonus', sammlung: 'Sammlung', brunnen: 'Brunnen' },
      ministriesTitel: 'Pro Ministry',
      keineMinistries: 'Noch kein Ministry gebaut',
      stufe: (n) => `Stufe ${n}`,
      anteil: (p) => `${p} % der Spenden`,
      ohneAuto: 'ohne AUTO',
      spenden: (f) => `Spenden ×${f}`,
      tempo: (f) => `Tempo ×${f}`,
      dauer: (t) => `Dauer ${t}`,
      platz: (f) => `Platz-Bonus ×${f}`,
    },
    // Reiter „Offline“
    offline: {
      titel: 'Offline-Ertrag',
      erklaerung: `Das bekommst du, wenn du die App schließt. Pausen unter ${REGELN.offlineAnteilAbSek} Sekunden zählen voll.`,
      anteil: 'Dein Offline-Anteil',
      grund: 'Grundwert',
      hirte: (name) => name,
      keinHirte: 'Hirte (nicht dabei)',
      gaben: 'Gaben und Prüfungen',
      deckel: 'Obergrenze',
      gedeckelt: 'Gedeckelt',
      zeitTitel: 'Höchstzeit offline',
      zeitGrund: 'Grundwert',
      zeitHirte: (name) => name,
      zeitGesamt: 'Zusammen',
      ohneTitel: 'Ohne Hirte',
      ohneAnteil: 'Offline-Anteil',
      ohneZeit: 'Höchstzeit',
      hirteHinweis: 'Der Hirte erhöht Anteil und Höchstzeit, solange er in deinem Durchlauf mitspielt.',
    },
  },

  // Fenster beim Antippen des Prestige-Zählers (Platzhalter-Texte, Lukas kann sie ändern)
  prestige: {
    titel: 'Prestige',
    bisher: (n) => `Bisher ${n}× Prestige`,
    // ab 0.39.0 (Wunsch Lukas: Fenster übersichtlicher, Texte Vorschlag Claude): Belohnung oben, Durchlauf darunter
    text: (anzahl) => `Danach wählst du deine ${anzahl} Ministries und Charaktere neu.`,
    belohnungTitel: 'Deine Belohnung',
    segen: 'Segen',
    karten: 'Karten',
    // ab 0.38.0 (Feedback #2): Bonus fürs Weiterleveln des höchsten Platzes (Vorschlag Claude)
    bonusText: (ab, prozent) => `+${String(prozent).replace('.', ',')} % je Stufe über ${ab}`,
    bonusWert: (prozent) => `+${String(prozent).replace('.', ',')} % Bonus`,
    // ab 0.67.0 (Wunsch Lukas): Meilenstein-Truhen (Texte Vorschlag Claude)
    meilensteinNaechste: (nr, truhe) => `Bei Prestige ${nr}: ${truhe} geschenkt`,
    meilensteinAbholen: (nr, truhe) => `${truhe} (Prestige ${nr}) abholen`,
    zurueckgesetzt: 'Weg',
    zurueckgesetztWas: 'Spenden, Stufen und AUTO',
    bleibt: 'Bleibt',
    bleibtWas: 'Segen, Karten, Karten-Level und Charaktere',
    // ab 0.40.0 (Wunsch Lukas: direkter Vergleich Bonus/Malus; Texte Vorschlag Claude)
    vergleichTitel: 'Bonus und Malus',
    bonusTitel: 'Aktueller Bonus',
    malusTitel: 'Aktueller Malus',
    keinBonus: 'Noch kein Bonus aktiv – baue deine Ministries.',
    // ab 0.40.1 (Wunsch Lukas): oben die Gesamtwirkung, aufklappbar woher sie kommt (beide Felder gleich)
    prestigeKurz: (prozent) => `Prestige +${String(prozent).replace('.', ',')} %`,
    woherBonus: 'Alle Boni zeigen',
    woherMalus: 'Woher kommt das?',
    // ab 0.40.2 (Wunsch Lukas): Wirkung eines normalen Charakters im aufgeklappten Bonus (Faktoren 1 fallen weg)
    charWirkung: (ministry, ertrag, tempo) => `${ministry}: ${[ertrag > 1.005 ? `Spenden ×${komma(Math.round(ertrag * 100) / 100)}` : '',
      tempo > 1.005 ? `Tempo ×${komma(Math.round(tempo * 100) / 100)}` : ''].filter(Boolean).join(' · ') || '–'}`,
    zuklappen: 'Zuklappen',
    gabenTitel: 'Gaben deiner Ministries',
    keinMalus: 'Keine Prüfung in diesem Durchlauf.',
    prestigeBonus: 'Prestige-Bonus',
    ausgeglichen: (name) => `Ausgeglichen durch ${name}`,
    ausgleich: (name) => `Ausgleich: ${name}`,
    durchlaufTitel: 'Dein Durchlauf',
    ministriesTitel: 'Ministries und ihre Gaben',
    charaktereTitel: 'Charaktere',
    stufe: (n) => `Stufe ${n}`,
    nichtGebaut: 'Gabe wirkt ab dem Bau',
    alleMinistries: 'alle Ministries',
    knopf: 'Prestige!',
    // ab 0.11.0, Wortlaut Lukas (29.11.2026); platz = höchster Platz, stufe = nötige Stufe
    bedingung: (platz, stufe) => `Benötigt das ${platz}. Ministry auf Stufe ${stufe}`,
    schliessen: 'Schließen',
  },

  // Ab 0.35.0 (Wunsch Lukas): Ministries nach dem Prestige selbst wählen, Prüfungen (Mali) und Gaben (Boni).
  // Alle Texte Vorschlag Claude – Lukas kann sie ändern.
  pruefungen: {
    titel: 'Neuer Durchlauf',
    pruefungenTitel: 'Prüfungen dieses Durchlaufs',
    keine: 'Noch keine Prüfungen. Ab dem 3. Prestige wird es spannender.',
    namen: {
      spendenHalb: 'Spenden halbiert',
      langsam: 'Alles dauert länger',
      offlineWenig: 'Offline halbiert',
      eineQuest: 'Nur 1 Quest',
      abklingDoppelt: 'Abklingzeiten verdoppelt',
      teuer: 'Bauen wird teurer',
      autoTeuer: 'AUTO wird teurer',
      karrenSelten: 'Karren kommt seltener',
      wenigerKarten: 'Weniger Bonus-Karten',
      pfarrerWenig: 'Pfarrer gibt weniger',
      tempoKurz: 'Tempo hält kürzer', // ab 0.40.0
    },
    // p = Prüfung aus js/inhalte/pruefungen.js
    wirkung: (p) => ({
      spenden: `Spenden aller Ministries ×${komma(p.faktor)}`,
      dauer: `Alle Durchläufe dauern ×${komma(p.faktor)}`,
      offline: `Offline-Ertrag ×${komma(p.faktor)}`,
      quests: `Nur ${p.anzahl} Quest gleichzeitig`,
      abklingen: `Tempo-Knopf und Charaktere nach Zeit: Abklingzeit ×${komma(p.faktor)}`,
      kosten: `Bauen und Stufen kosten ×${komma(p.faktor)}`,
      auto: `AUTO kostet ×${komma(p.faktor)}`,
      karren: `Bibel-Karren kommt nur alle ${dauerText(REGELN.karrenAbstandSek / 60 * p.faktor)}`,
      bonusKarten: `Chance auf eine Karte je Bonus ×${komma(p.faktor)}`,
      pfarrer: `Pfarrer bringt nur ${Math.max(1, Math.round(REGELN.pfarrerSegen * p.faktor))} Segen`,
      tempo: `Tempo-Knopf hält nur ${Math.round(REGELN.tempoDauerSek * p.faktor)} Sekunden`,
    })[p.art] || '',
    // ab 0.40.1: kurze Form für „Aktueller Malus“ (passt zu gabeKurz)
    wirkungKurz: (p) => ({
      spenden: `Spenden ×${komma(p.faktor)}`,
      dauer: `Dauer ×${komma(p.faktor)}`,
      offline: `Offline ×${komma(p.faktor)}`,
      quests: `Nur ${p.anzahl} Quest`,
      abklingen: `Abklingzeiten ×${komma(p.faktor)}`,
      kosten: `Kosten ×${komma(p.faktor)}`,
      auto: `AUTO ×${komma(p.faktor)}`,
      karren: `Karren seltener ×${komma(p.faktor)}`,
      bonusKarten: `Karten-Chance ×${komma(p.faktor)}`,
      pfarrer: `Pfarrer ×${komma(p.faktor)}`,
      tempo: `Tempo-Knopf ×${komma(p.faktor)}`,
    })[p.art] || '',
    // Gabe eines Ministrys: g = Eintrag aus GABEN, s = Stärke auf dem aktuellen Karten-Level
    gabeTitel: 'Gabe',
    gabe: (g, s) => ({ // ab 0.43.0 (Wunsch Lukas: jedes Level sichtbar): Faktoren als Prozent mit einer Nachkommastelle
      spenden: `Spenden aller Ministries ${prozentPlus(s)}`,
      geschwindigkeit: `Alle Ministries ${prozentBetrag(s)} schneller`,
      offline: `Offline-Ertrag ${prozentPlus(s)}`,
      quests: `+1 Quest (höchstens 3), Quest-Truhen +${komma(s)} ${s === 1 ? 'Karte' : 'Karten'}`,
      abklingen: `Abklingzeiten ${prozentPlus(s)} (Tempo-Knopf, Charaktere nach Zeit)`,
      kosten: `Erlös: Bauen und Stufen ${prozentBetrag(s)} günstiger`, // ab 0.44.0 „Erlös:“ (Lukas, Karten-Doc)
      auto: `AUTO ${prozentBetrag(s)} günstiger`,
      karren: `Bibel-Karren ${prozentBetrag(s)} öfter (alle ${dauerText(REGELN.karrenAbstandSek / 60 * s)}), +${g.karrenSegen || 0} Segen`,
      bonusKarten: `Chance auf eine Karte je Bonus +${komma(s * 100)} %`,
      pfarrer: `Pfarrer bringt ${prozentPlus(s)} Segen`,
      tempo: `Tempo-Knopf hält ${prozentBetrag(s)} länger`,
      prestigeKarten: `Beim Prestige +${komma(s)} Karten`,
      bonusSegen: `Jeder Bonus +${komma(s)} Segen`,
      juengerschaft: `Spenden aller Ministries ${prozentPlus(s)}`, // ab 1.12.0 (Vorschlag Claude)
      // ab 1.32.1 (Texte Vorschlag Claude, Go Lukas 29.12.2026)
      ernte: `Spenden aller Ministries +${komma(s)}\u00a0% je Stunde im Durchlauf (höchstens +${komma1(s * g?.vollNachStd)}\u00a0%)`,
      offlineStunden: `Offline-Zeit +${komma(s)} Stunden`,
      rueckenwind: `Alle ${dauerText(REGELN.rueckenwind.abstandSek / 60).replace('min', 'Minuten')}: alle Ministries ${komma(s)} Sekunden lang ${komma(REGELN.rueckenwind.faktor)}× so schnell`,
    })[g?.art] || '',
    // ab 0.43.0 (Wunsch Lukas: „Name der Gabe“ auf der Ministry-Karte) – Namen Vorschlag Claude, ab 0.44.0 Lukas' Namen aus dem Karten-Doc
    gabeNamen: {
      orgel: 'Volle Kollekte',
      lobpreis: 'Feuer des Geistes',
      bibel: 'Bibelfest',
      kinderkirche: 'Spielstunde',
      jugendkreis: 'Energydrink',
      kirchenchor: 'Benefizkonzert',
      jugendgottesdienst: 'Die Jugend macht’s',
      senioren: 'Kaffee und Kuchen',
      krabbelgruppe: 'Was hast du da?',
      pfadfinder: 'Allzeit bereit',
      blasorchester: 'Langer Atem',
      jungschar: 'Schatzsuche',
      kirchencafe: 'Ständerling',
      juengerschule: 'Menschenfischer', // ab 1.12.0 (Vorschlag Claude)
      gemeindegarten: 'Reiche Ernte', // ab 1.32.1 (alle drei Vorschlag Claude, Go Lukas 29.12.2026)
      livestream: 'Mediathek',
      missionsflieger: 'Rückenwind',
    },
    gabeHinweis: 'Wirkt, solange das Ministry im Durchlauf gebaut ist.',
    // ab 0.35.1: kurze Form für die Tabelle der Ministry-Karte und „Nächstes Level bringt“
    gabeKurz: (g, s) => ({ // ab 0.43.0: Prozent mit einer Nachkommastelle, damit jedes Level sichtbar ist
      spenden: `Spenden ${prozentPlus(s)}`,
      geschwindigkeit: `Tempo ${prozentPlus(s)}`,
      offline: `Offline ${prozentPlus(s)}`,
      quests: `Quest-Truhen +${komma(s)}`,
      abklingen: `Abklingzeiten ${prozentPlus(s)}`,
      kosten: `Kosten ${prozentPlus(s)}`,
      auto: `AUTO ${prozentPlus(s)}`,
      karren: `Karren-Abstand ${prozentPlus(s)}`,
      bonusKarten: `Karten-Chance +${komma(s * 100)} %`,
      pfarrer: `Pfarrer ${prozentPlus(s)}`,
      tempo: `Tempo-Knopf ${prozentPlus(s)}`,
      prestigeKarten: `Prestige +${komma(s)} Karten`,
      bonusSegen: `Bonus +${komma(s)} Segen`,
      juengerschaft: `Spenden ${prozentPlus(s)}`, // ab 1.12.0
      ernte: `Spenden +${komma(s)}\u00a0% je Stunde`, // ab 1.32.1
      offlineStunden: `Offline-Zeit +${komma(s)} h`,
      rueckenwind: `Rückenwind ${komma(s)} s`,
    })[g?.art] || '',
    gabeNaechstes: (vorher, nachher) => `Gabe: ${vorher} → ${nachher}`,
    gabeAktiv: 'Wirkt gerade',
    gabeWartet: 'Wirkt ab dem Bau',
    gleichtAus: (name) => `Mildert „${name}“`,
    gegen: (name) => `Hilft dagegen: ${name}`,
    // ab 0.48.0 (Wunsch Lukas): Ministries per Haken wie die Charaktere, Texte Vorschlag Claude
    plaetzeTitel: (n, soll) => `Deine Ministries ${n}/${soll}`,
    erklaerung: (soll) => `Wähle ${soll} Ministries für diesen Durchlauf. Die Plätze verteilt das Spiel: Platz 1 steht unten und wird zuerst gebaut.`,
    platz: (nr) => `Platz ${nr}`,
    nochMinistries: (n) => (n === 1 ? 'Noch 1 Ministry wählen' : `Noch ${n} Ministries wählen`),
    sortieren: 'Sortieren',
    sortierung: { standard: 'Standard', level: 'Level', seltenheit: 'Seltenheit' },
    empfohlen: 'Empfohlen',
    los: 'Los geht\'s!',
    // ab 0.38.0 Charakter-Auswahl (Wunsch Lukas, Texte Vorschlag Claude)
    charaktereTitel: (n, soll) => `Deine Charaktere ${n}/${soll}`,
    charaktereErklaerung: (soll) => `Wähle ${soll} Charaktere für diesen Durchlauf. Die anderen spielen nicht mit.`,
    charakterRuht: (ministry) => `${ministry} ist nicht dabei – wirkt in diesem Durchlauf nicht`, // ab 0.45.0, Vorschlag Claude
    nochCharaktere: (n) => (n === 1 ? 'Noch 1 Charakter wählen' : `Noch ${n} Charaktere wählen`),
    // Josua (ab 0.35.0, Vorschlag Claude)
    wuerfeln: 'Neu würfeln',
    streichen: 'Streichen',
    josuaRest: (name, w, s, m = 0) => `${name}: noch ${w}× neu würfeln${s ? `, ${s}× streichen` : ''}${m ? `, ${m}× Mauern fallen` : ''}`,
    mauern: (segen) => `Mauern fallen (+${segen} Segen)`, // ab 0.88.1, Josua (Vorschlag Claude)
    knopf: 'Prüfungen und Gaben',
    // ab 1.4.0 (Wunsch Lukas): Vorlagen für Ministries + Charaktere, Texte Vorschlag Claude
    vorlagen: {
      titel: (n, max) => `Vorlagen ${n}/${max}`,
      erklaerung: 'Speichere deine Auswahl (Ministries + Charaktere) und lade sie beim nächsten Mal mit einem Tipp.',
      leer: 'Noch keine Vorlage gespeichert.',
      speichern: '+ Speichern',
      bearbeiten: 'Bearbeiten',
      fertig: 'Fertig',
      platzhalter: 'Name der Vorlage',
      ok: 'Speichern',
      abbrechen: 'Abbrechen',
      umbenennen: 'Umbenennen',
      ueberschreiben: 'Aktuelle Auswahl speichern',
      loeschen: 'Löschen',
      loeschenFrage: 'Wirklich löschen?',
      voll: (max) => `Alle ${max} Plätze belegt – lösch oder überschreib eine Vorlage.`,
      inhalt: (m, c) => `${m === 1 ? '1 Ministry' : `${m} Ministries`} · ${c === 1 ? '1 Charakter' : `${c} Charaktere`}`,
      anzahlMinistries: (m) => (m === 1 ? '1 Ministry' : `${m} Ministries`),
      anzahlCharaktere: (c) => (c === 1 ? '1 Charakter' : `${c} Charaktere`),
      geladen: (name) => `„${name}“ geladen`,
      fehlen: (name, n) => `„${name}“ geladen – ${n === 1 ? '1 Karte ist' : `${n} Karten sind`} gerade nicht verfügbar`,
      gespeichert: (name) => `„${name}“ gespeichert`,
    },
  },
};
