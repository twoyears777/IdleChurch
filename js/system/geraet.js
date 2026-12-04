// SYSTEM: Geräte-Infos für Bug-Meldungen (ab 0.38.0, Wunsch Lukas: „beim Bug auch Infos zum Gerät zur Fehleranalyse“).
// Nur technische Angaben, keine Namen/IDs: Browser-Kennung (enthält Gerät und System), Bildschirm, Fenster,
// Pixeldichte, Homebildschirm-App ja/nein, Sprache. Höchstens 300 Zeichen (so viel nimmt Supabase an).
// Keine Texte, kein Design.
export function geraetInfo(nav = globalThis.navigator, fenster = globalThis.window) {
  try {
    const s = fenster?.screen || {};
    const homebildschirm = !!(nav?.standalone || fenster?.matchMedia?.('(display-mode: standalone)')?.matches);
    const teile = [
      `bs ${s.width || '?'}x${s.height || '?'}`,
      `fe ${fenster?.innerWidth || '?'}x${fenster?.innerHeight || '?'}`,
      `dpr ${fenster?.devicePixelRatio || '?'}`,
      homebildschirm ? 'app' : 'browser',
      nav?.language || '?',
      nav?.userAgent || '?',
    ];
    return teile.join(' | ').slice(0, 300);
  } catch {
    return '';
  }
}
