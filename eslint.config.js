// ESLint (flat config). Kein Build-Schritt: nur `npm run lint`.
// Spielcode (js/, design/, sw.js): Funde sind erst einmal Warnungen, damit die CI grün bleibt.
// Tests und Werkzeuge: Funde sind Fehler.
import js from '@eslint/js';
import globals from 'globals';

const spielcode = ['js/**/*.js', 'design/**/*.js', 'sw.js', 'rettung/**/*.js']; // rettung/ ab 0.52.3: lädt auch js/start.js
const unusedVars = (stufe) => [stufe, { args: 'after-used', caughtErrors: 'none' }];

export default [
  { ignores: ['node_modules/**', 'js/fremd/**', 'assets/**', 'icons/**', '.claude/**', 'server/match/seite/**', 'server/match/.wrangler/**'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
    rules: { 'no-unused-vars': unusedVars('error') },
  },
  { files: ['js/**/*.js', 'design/**/*.js', 'rettung/**/*.js', 'admin/**/*.js'], languageOptions: { globals: { ...globals.browser } } },
  { files: ['sw.js'], languageOptions: { globals: { ...globals.serviceworker } } },
  {
    files: ['tests/**/*.mjs', 'werkzeuge/**/*.mjs', 'eslint.config.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  // ab 1.26.0: Match-Server bei Cloudflare (Laufzeit wie ein Service Worker) und sein Bau-Skript (Node)
  { files: ['server/**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.serviceworker, WebSocketPair: 'readonly' } } },
  // ab 0.84.0: CommonJS-Werkzeuge (z. B. werkzeuge/kritzel/render.cjs, Playwright) – require/__dirname + document im Browser-Teil
  { files: ['werkzeuge/**/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } } },
  // Spielcode: vorerst nur warnen
  {
    files: spielcode,
    rules: {
      ...Object.fromEntries(Object.keys(js.configs.recommended.rules).map((r) => [r, 'warn'])),
      'no-unused-vars': unusedVars('warn'),
    },
  },
  // ab 0.40.3 (Kompatibilitäts-Check): Spielcode nur mit Sprachmitteln bis ES2020 (iOS 13.4 / Chrome 80). Neuere Syntax
  // (z. B. ||=, ??=, #privat, static {}) ist ein Fehler. Neuere Funktionen siehe tests/kompatibilitaet.test.mjs.
  { files: spielcode, languageOptions: { ecmaVersion: 2020 } },
  // Hinweis für zu alte Geräte: klassische Skripte in ES5 (müssen auch dort laufen, wo das Spiel nicht startet)
  { files: ['js/system/altgeraet.js', 'js/inhalte/texte/altgeraet.js'], languageOptions: { ecmaVersion: 5, sourceType: 'script' } },
];
