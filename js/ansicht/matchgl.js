// ANSICHT: Zeichner fürs Match-Spiel auf dem Grafikchip (WebGL, ab 1.26.0, Rückmeldung Lukas 27.12.2026: Figuren wirkten wie Einzelbilder).
// Alles liegt auf einer einzigen Leinwand: Boden, Bilder, Schrift und die 3D-Figuren. Lägen sie auf mehreren, könnte eine ein Bild
// hinterherhängen, und Figuren und Boden würden gegeneinander zittern. Was wo gezeichnet wird, steht in js/ansicht/match.js.
// Netze: assets/match/*.bin aus werkzeuge/match/netz.py (Aufbau steht dort).
import { MATCH_BILD } from '../../design/match.js';

const Z = MATCH_BILD.zeichner, weissTeil = 4 / Z.blatt; // weißer Fleck links oben im Sammelbild

// Flächen und Bilder: Farbe mal Bild, Alpha schon eingerechnet
const FLAECHE_V = `attribute vec2 ort, stelle; attribute vec4 farbe; uniform vec2 blatt; varying vec2 s; varying vec4 f;
void main() { s = stelle; f = farbe; gl_Position = vec4(ort.x * blatt.x - 1.0, 1.0 - ort.y * blatt.y, 0.0, 1.0); }`;
const FLAECHE_F = `precision mediump float; varying vec2 s; varying vec4 f; uniform sampler2D bild;
void main() { gl_FragColor = texture2D(bild, s) * f; }`;

// Netze: Knochen 0 Rumpf, 1 Kopf, 2 Arm rechts, 3 Arm links, 4 Fuß links, 5 Fuß rechts, 6 was die rechte Hand hält (werkzeuge/match/netz.py)
const NETZ_V = `precision highp float;
attribute vec3 ort, farbe; attribute vec4 normale; attribute vec2 art; // normale.w = Leuchten, art = Knochen, Kontur
uniform vec2 blatt, stelle, drehung; uniform vec4 fuss, arm; uniform vec2 masse; uniform vec3 griff, haltung; uniform mediump float kontur; uniform float armLinks;
varying vec3 n, f; varying float l;
void kippen(inout vec3 p, inout vec3 m, vec3 um, float w) { // um die Querachse: vor und zurück
  float c = cos(w), s = sin(w); vec2 a = p.yz - um.yz; p.yz = um.yz + vec2(a.x * c - a.y * s, a.x * s + a.y * c); m.yz = vec2(m.y * c - m.z * s, m.y * s + m.z * c);
}
void main() {
  vec3 p = ort * 4.0, m = normale.xyz; float k = art.x, oben = 1.0;
  if (k < 0.5) { // Rumpf: unten mit den Beinen, oben mit den Armen, dazwischen verdreht sich der Stoff; der Saum schwingt mit den Füßen
    oben = smoothstep(0.30, 0.95, p.z); p.y += mix(fuss.x, fuss.z, smoothstep(-0.3, 0.3, p.x)) * 0.5 * (1.0 - smoothstep(0.0, 0.6, p.z));
  } else if (k < 1.5) kippen(p, m, vec3(0.0, 0.0, 1.05), haltung.z);
  else if (k < 2.5 || k > 5.5) {
    if (k > 5.5) p = griff + (p - griff) * arm.w;
    kippen(p, m, vec3(0.30, -0.02, 0.97), arm.x); p.y -= arm.y; p.z += arm.z;
  } else if (k < 3.5) kippen(p, m, vec3(-0.30, -0.02, 0.97), armLinks);
  else { oben = 0.0; p.yz += k < 4.5 ? fuss.xy : fuss.zw; }
  p += m * art.y * kontur * 0.0005;
  p.y -= haltung.y * p.z * p.z * 0.5; p.x += haltung.x * p.z; // vorlehnen, watscheln
  float w = mix(drehung.x, drehung.y, oben), c = cos(w), s = sin(w);
  p.xy = vec2(p.x * c - p.y * s, p.x * s + p.y * c); n = vec3(m.x * c - m.y * s, m.x * s + m.y * c, m.z);
  f = pow(farbe, vec3(2.2)); l = normale.w * 0.498;
  vec2 q = stelle + vec2(p.x, -(p.y * 0.788 + p.z * 0.616) * masse.y) * masse.x;
  float nah = (p.z * 0.788 - p.y * 0.616 - kontur * 0.012) * 0.2;
  gl_Position = vec4(q.x * blatt.x - 1.0, 1.0 - q.y * blatt.y, -nah, 1.0);
}`;
const NETZ_F = `precision mediump float; varying vec3 n, f; varying float l; uniform float kontur, alpha, weiss; uniform vec3 strich;
void main() {
  vec3 o;
  if (kontur > 0.5) o = strich;
  else { // warme Sonne von links oben, kühles Gegenlicht, wie in den gerenderten Bildern
    vec3 m = normalize(n); float a = max(0.0, dot(m, vec3(-0.339, -0.264, 0.903))), b = max(0.0, dot(m, vec3(0.466, -0.699, 0.543)));
    vec3 licht = vec3(1.0, 0.90, 0.72) * (0.52 + 0.17 * m.z) + vec3(1.0, 0.88, 0.66) * 0.76 * smoothstep(0.0, 1.0, a) + vec3(0.75, 0.82, 1.0) * 0.14 * b;
    float glanz = pow(max(0.0, dot(m, vec3(-0.176, -0.457, 0.872))), 28.0) * 0.08;
    o = pow(clamp(f * (licht + l) + glanz, 0.0, 1.0), vec3(0.4545));
  }
  gl_FragColor = vec4(mix(o, vec3(1.0), weiss), 1.0) * alpha;
}`;

const farben = new Map();
function farbeVon(s) { // '#rrggbb' oder 'rgba(r, g, b, a)' → [r, g, b, a] in 0…1
  let f = farben.get(s);
  if (!f) {
    const z = s[0] === '#' ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g).map(Number);
    f = [z[0] / 255, z[1] / 255, z[2] / 255, z[3] ?? 1]; farben.set(s, f);
  }
  return f;
}

export function netzLesen(daten) {
  const [punkte, ecken] = new Uint32Array(daten, 0, 2);
  if (daten.byteLength !== 8 + punkte * 16 + ecken * 2) throw new Error('Netz beschädigt');
  return { punkte: new Uint8Array(daten, 8, punkte * 16), ecken: new Uint16Array(daten, 8 + punkte * 16, ecken) };
}

// bilder = { name: Image }, netze = { name: ArrayBuffer }. boden bekommt ein eigenes Blatt, alles andere kommt in ein Sammelbild.
export function glEinrichten(leinwand, bilder, netze, beiVerlust = () => {}) {
  const gl = leinwand.getContext('webgl', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL fehlt');
  const roh = new ArrayBuffer(Z.ecken * 20), zahlen = new Float32Array(roh), bytes = new Uint8Array(roh), ganz = new Uint32Array(roh);
  let n = 0, blatt = null, verloren = false, schicht = 0, b = 1, h = 1; // n = Ecken im Schub, blatt = Bild, das gerade dran ist
  let P, N, puffer, blaetter, koerper; // Programme und Grafikspeicher, nach einem Verlust neu
  const orte = {}, worte = new Map(); let wortBlatt, wortStift, wx, wy;

  function programm(v, f, namen) {
    const p = gl.createProgram();
    for (const [art, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    namen.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error('WebGL: ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < (gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0); i++) { const { name } = gl.getActiveUniform(p, i); u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  }
  function hochladen(bild) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild); return t;
  }
  const neuesBlatt = () => { const c = document.createElement('canvas'); c.width = c.height = Z.blatt; const s = c.getContext('2d'); s.fillStyle = 'white'; s.fillRect(0, 0, 8, 8); return [c, s]; }; // Ecke links oben weiß: für einfarbige Flächen
  function wortLeeren() { worte.clear(); if (!wortBlatt) [wortBlatt, wortStift] = neuesBlatt(); else { wortStift.clearRect(0, 0, Z.blatt, Z.blatt); wortStift.fillStyle = 'white'; wortStift.fillRect(0, 0, 8, 8); } wx = 12; wy = 0; }

  function bauen() {
    P = programm(FLAECHE_V, FLAECHE_F, ['ort', 'stelle', 'farbe']); N = programm(NETZ_V, NETZ_F, ['ort', 'normale', 'farbe', 'art']);
    puffer = gl.createBuffer();
    const [blattDinge, stift] = neuesBlatt(); let x = 12, y = 0, zeile = 0;
    for (const [name, bild] of Object.entries(bilder).filter(([k]) => k !== 'boden').sort((p, q) => q[1].height - p[1].height)) {
      if (x + bild.width + 4 > Z.blatt) { x = 0; y += zeile + 4; zeile = 0; }
      if (y + bild.height > Z.blatt) throw new Error('Sammelbild ist voll');
      stift.drawImage(bild, x, y); orte[name] = [x / Z.blatt, y / Z.blatt, (x + bild.width) / Z.blatt, (y + bild.height) / Z.blatt]; x += bild.width + 4; zeile = Math.max(zeile, bild.height);
    }
    orte.boden = [0, 0, 1, 1];
    wortLeeren(); blaetter = { dinge: hochladen(blattDinge), boden: hochladen(bilder.boden), worte: hochladen(wortBlatt) };
    blattDinge.width = 0; // Zwischenbild gleich wieder freigeben (iPhone)
    koerper = {};
    for (const [name, daten] of Object.entries(netze)) {
      const { punkte, ecken } = netzLesen(daten), v = gl.createBuffer(), e = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, punkte, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ecken, gl.STATIC_DRAW);
      koerper[name] = { v, e, n: ecken.length };
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  }
  // iOS nimmt der App im Hintergrund manchmal den Grafikspeicher weg: dann neu aufbauen, sobald er wieder da ist
  const weg = (e) => { e.preventDefault(); verloren = true; beiVerlust(); }, wieder = () => { try { bauen(); verloren = false; } catch (f) { console.error(f); } }; // klappt es nicht, bleibt verloren stehen und js/match.js bietet „Neu laden“ an
  leinwand.addEventListener('webglcontextlost', weg); leinwand.addEventListener('webglcontextrestored', wieder);
  bauen();

  // ---------- Flächen sammeln ----------
  function schub() {
    if (!n || verloren) { n = 0; return; }
    gl.useProgram(P.p); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.uniform2f(P.u.blatt, 2 / b, 2 / h);
    gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferData(gl.ARRAY_BUFFER, bytes.subarray(0, n * 20), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 20, 16);
    for (let i = 0; i < 4; i++) if (i < 3) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i);
    gl.bindTexture(gl.TEXTURE_2D, blaetter[blatt]); gl.drawArrays(gl.TRIANGLES, 0, n); n = 0;
  }
  const fb = new Uint8Array(4).fill(255), fw = new Uint32Array(fb.buffer); // Farbe, die gerade dran ist: vier Bytes, auf einmal geschrieben
  function farbe(s, alpha = 1) { const f = farbeVon(s), a = f[3] * Math.max(0, Math.min(1, alpha)) * 255; fb[0] = f[0] * a; fb[1] = f[1] * a; fb[2] = f[2] * a; fb[3] = a; }
  function ecke(x, y, u, v) { const i = n * 5; zahlen[i] = x; zahlen[i + 1] = y; zahlen[i + 2] = u; zahlen[i + 3] = v; ganz[i + 4] = fw[0]; n++; }
  const punkt = (x, y) => ecke(x, y, weissTeil, weissTeil); // einfarbig
  const platz = (mehr, name) => { if (n + mehr > Z.ecken || (blatt !== name && n)) schub(); blatt = name; };
  const glatt = () => (blatt === 'worte' ? 'worte' : 'dinge');
  function dreieck(ax, ay, bx, by, cx, cy) { platz(3, glatt()); punkt(ax, ay); punkt(bx, by); punkt(cx, cy); }
  const viereck = (ax, ay, bx, by, cx, cy, dx, dy) => { dreieck(ax, ay, bx, by, cx, cy); dreieck(ax, ay, cx, cy, dx, dy); };

  // Scheibe oder Ring (innen > 0), auch nur ein Stück davon; rx/ry = Halbmesser quer und hoch
  function ring(x, y, rx, ry, innenX, innenY, s, alpha = 1, von = 0, bis = Math.PI * 2) {
    farbe(s, alpha);
    const teile = Math.max(6, Math.min(96, Math.ceil(Math.sqrt(Math.max(rx, ry)) * 3.6 * (bis - von) / 6.28)));
    let c = Math.cos(von), d = Math.sin(von); platz(teile * 6, glatt());
    for (let i = 1; i <= teile; i++) {
      const w = von + (bis - von) * i / teile, e = Math.cos(w), f = Math.sin(w);
      const ax = x + c * rx, ay = y + d * ry, bx = x + e * rx, by = y + f * ry;
      if (innenX > 0) { const cx = x + e * innenX, cy = y + f * innenY; punkt(ax, ay); punkt(bx, by); punkt(cx, cy); punkt(ax, ay); punkt(cx, cy); punkt(x + c * innenX, y + d * innenY); } else { punkt(x, y); punkt(ax, ay); punkt(bx, by); }
      c = e; d = f;
    }
  }
  // Vieleck, von punkte[0] aus gefächert (die Form muss von dort aus ganz zu sehen sein)
  function vieleck(punkte, s, alpha = 1) { // ohne „...“: Das legte je Bild Hunderte Kilobyte Müll an
    farbe(s, alpha); const a = punkte[0]; for (let i = 2; i < punkte.length; i++) { const p = punkte[i - 1], q = punkte[i]; dreieck(a[0], a[1], p[0], p[1], q[0], q[1]); }
  }
  function flaeche(ax, ay, bx, by, cx, cy, dx, dy, s, alpha = 1) { farbe(s, alpha); viereck(ax, ay, bx, by, cx, cy, dx, dy); }
  const rechteck = (x0, y0, x1, y1, s, alpha) => flaeche(x0, y0, x1, y0, x1, y1, x0, y1, s, alpha);
  // Linie; alphas = Deckkraft je Punkt (für ausblendende Streifen). An den Ecken auf Gehrung, sonst lägen durchsichtige Stücke doppelt.
  function zug(punkte, dick, s, zu = false, alphas = null) {
    const m = punkte.length, seite = punkte.map((p, i) => {
      const v = punkte[i ? i - 1 : zu ? m - 1 : 0], w = punkte[i < m - 1 ? i + 1 : zu ? 0 : m - 1], a = Math.hypot(p[0] - v[0], p[1] - v[1]) || 1, d = Math.hypot(w[0] - p[0], w[1] - p[1]) || 1;
      let nx = 0, ny = 0; if (p !== v) { nx -= (p[1] - v[1]) / a; ny += (p[0] - v[0]) / a; } if (p !== w) { nx -= (w[1] - p[1]) / d; ny += (w[0] - p[0]) / d; }
      const l = nx * nx + ny * ny || 1, g = dick / 2 * Math.min(2.5, (p !== v && p !== w ? 2 : 1) / l); return [nx * g, ny * g];
    });
    for (let i = 0; i < (zu ? m : m - 1); i++) {
      const j = (i + 1) % m, p = punkte[i], q = punkte[j], [ax, ay] = seite[i], [bx, by] = seite[j];
      platz(6, glatt()); const e = (z, o) => { farbe(s, alphas ? alphas[z] : 1); ecke(punkte[z][0] + o * seite[z][0], punkte[z][1] + o * seite[z][1], weissTeil, weissTeil); };
      if (alphas) { e(i, 1); e(j, 1); e(j, -1); e(i, 1); e(j, -1); e(i, -1); } else { farbe(s); viereck(p[0] + ax, p[1] + ay, q[0] + bx, q[1] + by, q[0] - bx, q[1] - by, p[0] - ax, p[1] - ay); }
    }
  }
  // Bild: Mitte (x, y), Breite, Höhe; drehen um (x, y), oben = Abstand der Oberkante von (x, y)
  function bild(name, x, y, breit, hoch, { oben = -hoch / 2, drehen = 0, spiegeln = false, alpha = 1 } = {}) {
    const ort = orte[name], u0 = ort[0], v0 = ort[1], u1 = ort[2], v1 = ort[3], c = Math.cos(drehen), s = Math.sin(drehen), l = spiegeln ? breit / 2 : -breit / 2, r = -l, t = oben + hoch;
    platz(6, name === 'boden' ? 'boden' : 'dinge'); fb.fill(255 * Math.max(0, Math.min(1, alpha)));
    const e = (px, py, u, v) => ecke(x + px * c - py * s, y + px * s + py * c, u, v);
    e(l, oben, u0, v0); e(r, oben, u1, v0); e(r, t, u1, v1); e(l, oben, u0, v0); e(r, t, u1, v1); e(l, t, u0, v1);
  }

  // ---------- Schrift: jedes Wort einmal weiß mit dunklem Rand gemalt, dann als Bild eingefärbt ----------
  function wort(s, rand) {
    let w = worte.get(s);
    if (w) return w;
    wortStift.font = `${Z.schrift}px "Lilita One", sans-serif`; wortStift.textBaseline = 'middle'; wortStift.textAlign = 'left'; wortStift.lineJoin = 'round';
    const luft = 12, weit = wortStift.measureText(s).width, breit = Math.ceil(weit) + 2 * luft, hoch = Z.schrift + 2 * luft;
    if (wx + breit > Z.blatt) { wx = 0; wy += hoch + 2; }
    if (wy + hoch > Z.blatt) { schub(); wortLeeren(); }
    wortStift.font = `${Z.schrift}px "Lilita One", sans-serif`; wortStift.strokeStyle = rand; wortStift.lineWidth = Z.schrift * 0.26; wortStift.fillStyle = 'white';
    wortStift.strokeText(s, wx + luft, wy + hoch / 2); wortStift.fillText(s, wx + luft, wy + hoch / 2);
    w = { weit: weit / Z.schrift, breit: breit / Z.schrift, hoch: hoch / Z.schrift, ort: [wx / Z.blatt, wy / Z.blatt, (wx + breit) / Z.blatt, (wy + hoch) / Z.blatt] };
    worte.set(s, w); wx += breit + 2;
    if (!verloren) { gl.bindTexture(gl.TEXTURE_2D, blaetter.worte); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wortBlatt); }
    return w;
  }
  const breiteVon = (s, gross, rand) => wort(s, rand).weit * gross;
  function text(s, x, y, gross, f, rand, alpha = 1) {
    const w = wort(s, rand), [u0, v0, u1, v1] = w.ort, l = x - w.breit * gross / 2, r = l + w.breit * gross, o = y - w.hoch * gross / 2, u = o + w.hoch * gross;
    platz(6, 'worte'); farbe(f, alpha); ecke(l, o, u0, v0); ecke(r, o, u1, v0); ecke(r, u, u1, v1); ecke(l, o, u0, v0); ecke(r, u, u1, v1); ecke(l, u, u0, v1);
  }

  // ---------- 3D-Netz ----------
  // o = Haltung: { x, y (Fußpunkt in Bildpunkten), k (Bildpunkte je Einheit), lang, unten, oben (Drehung), fuss: [y, z, y, z], arm: [kippen, vor, hoch, waffe], armLinks, griff, wank, vor, kopf, alpha, weiss }
  const strich = farbeVon(MATCH_BILD.farben.strich).slice(0, 3), ruhe = [0, 0, 0, 1], null4 = [0, 0, 0, 0], null3 = [0, 0, 0];
  function netz(name, o) {
    schub(); if (verloren) return;
    const m = koerper[name], u = N.u, alpha = o.alpha ?? 1, tiefe = 1 - (schicht = Math.min(Z.schichten - 1, schicht + 1)) / Z.schichten;
    gl.useProgram(N.p); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.depthRange(tiefe, tiefe + 1 / Z.schichten);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.e); for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0, 3, gl.SHORT, true, 16, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 16, 8); gl.vertexAttribPointer(2, 3, gl.UNSIGNED_BYTE, true, 16, 12); gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, false, 16, 6);
    gl.uniform2f(u.blatt, 2 / b, 2 / h); gl.uniform2f(u.stelle, o.x, o.y); gl.uniform2f(u.drehung, o.unten, o.oben ?? o.unten);
    gl.uniform4fv(u.fuss, o.fuss || null4); gl.uniform4fv(u.arm, o.arm || ruhe); gl.uniform1f(u.armLinks, o.armLinks || 0); gl.uniform3fv(u.griff, o.griff || null3);
    gl.uniform2f(u.masse, o.k, o.lang ?? 1); gl.uniform3f(u.haltung, o.wank || 0, o.vor || 0, o.kopf || 0); gl.uniform1f(u.alpha, alpha); gl.uniform1f(u.weiss, o.weiss || 0); gl.uniform3fv(u.strich, strich);
    const beide = () => { gl.cullFace(gl.FRONT); gl.uniform1f(u.kontur, 1); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); gl.cullFace(gl.BACK); gl.uniform1f(u.kontur, 0); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
    if (alpha < 0.995) { gl.colorMask(false, false, false, false); beide(); gl.colorMask(true, true, true, true); } // durchsichtig: erst nur die Tiefe, sonst schimmert das Innere durch
    beide(); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
  }

  return {
    ring, vieleck, flaeche, rechteck, zug, bild, text, breiteVon, netz, schub,
    messen(breite, hoehe) { b = Math.max(1, breite); h = Math.max(1, hoehe); if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; } },
    anfang(grund) { n = 0; blatt = null; schicht = 0; if (verloren) return; const f = farbeVon(grund); gl.viewport(0, 0, b, h); gl.depthRange(0, 1); gl.clearColor(f[0], f[1], f[2], 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); },
    fertig: () => schub(),
    get verloren() { return verloren; }, // Grafikspeicher ist gerade weg: Es ist nichts zu sehen
    aufraeumen() { leinwand.removeEventListener('webglcontextlost', weg); leinwand.removeEventListener('webglcontextrestored', wieder); gl.getExtension('WEBGL_lose_context')?.loseContext(); leinwand.width = 0; leinwand.height = 0; }, // gibt den Grafikspeicher frei (iPhone)
  };
}
