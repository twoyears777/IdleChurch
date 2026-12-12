// Idle Church – Edge Function „idlechurch-sprueche“ (ab 0.73.0, Wunsch Lukas 09.12.2026): Sprechblasen der Charaktere.
// Projekt „manna“, eingespielt mit verify_jwt = false (prüft das Sitzungs-Token selbst über idlechurch_ki_erlauben).
// Secret ANTHROPIC_API_KEY (eigener Schlüssel für Idle Church, legt Lukas an). Modell Claude Haiku 5.5.
//
// POST { token, art: 'paket' | 'moment', charaktere: [{ id, name, rolle }], stand: { prestige, ministries: [{ name, stufe }],
//        pruefungen: [text] }, ereignisse: [text], gesagt?: [{ von, text }], anlass?: text }
// Ab 0.98.0 (Wunsch Lukas 12.12.2026, „Stimmen klingen weird“): Rollen mit Sprechweise, Prompt ohne Klischee-Liste,
// Gedächtnis „gesagt“ (zuletzt gezeigte Blasen, damit nichts wiederholt wird).
//  → paket:  { sprueche: { <anlass>: [{ von, text }] } }   (Platzhalter {ministry} {stufe} {karte} {level} erlaubt)
//  → moment: { sprueche: [{ von, text }] }                  (1–2 Zeilen, Mini-Gespräch)
//  → Fehler: { fehler: 'login' | 'grenze' | 'budget' | 'eingabe' | 'ki' }
// An die KI gehen nur Spieldaten (kein Benutzername, kein Konto, kein Gerät).
import Anthropic from "npm:@anthropic-ai/sdk";

const MODELL = "claude-haiku-5-5";
const PREIS_EIN = 0.1, PREIS_AUS = 0.5; // Mikro-Dollar pro Token (0,10 $ / 0,50 $ pro 1 Mio., Stand 03.11.2026)
const PAKET_ANLAESSE = ["bonus", "level", "auto", "tempo", "vernachlaessigt", "prestigeNah", "plaudern"];
const MAX_TEXT = 90;

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const DIENST = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ki = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY") });

const KOPF = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey, authorization, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const antwort = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...KOPF, "Content-Type": "application/json" } });

async function rpc(name: string, daten: unknown) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: DIENST, Authorization: `Bearer ${DIENST}`, "Content-Type": "application/json" },
    body: JSON.stringify(daten),
  });
  if (!r.ok) throw new Error(name + " " + r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}

// Eingaben kürzen und säubern (nur kurze Texte, keine Steuerzeichen)
const kurz = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
const zahl = (v: unknown) => Math.max(0, Math.min(1e9, Math.floor(Number(v) || 0)));

function eingabe(b: any) {
  if (!b || typeof b.token !== "string" || b.token.length !== 64) return null;
  if (b.art !== "paket" && b.art !== "moment") return null;
  const charaktere = (Array.isArray(b.charaktere) ? b.charaktere : []).slice(0, 6)
    .map((c: any) => ({ id: kurz(c?.id, 20).replace(/[^a-z]/g, ""), name: kurz(c?.name, 30), rolle: kurz(c?.rolle, 160) }))
    .filter((c: any) => c.id && c.name);
  if (!charaktere.length) return null;
  const s = b.stand || {};
  const stand = {
    prestige: zahl(s.prestige),
    ministries: (Array.isArray(s.ministries) ? s.ministries : []).slice(0, 7).map((m: any) => ({ name: kurz(m?.name, 30), stufe: zahl(m?.stufe) })),
    pruefungen: (Array.isArray(s.pruefungen) ? s.pruefungen : []).slice(0, 3).map((p: unknown) => kurz(p, 60)),
  };
  const ereignisse = (Array.isArray(b.ereignisse) ? b.ereignisse : []).slice(-10).map((e: unknown) => kurz(e, 80));
  const gesagt = (Array.isArray(b.gesagt) ? b.gesagt : []).slice(-12)
    .map((z: any) => ({ von: kurz(z?.von, 20).replace(/[^a-z]/g, ""), text: kurz(z?.text, MAX_TEXT) }))
    .filter((z: any) => z.von && z.text);
  const name = (id: string) => charaktere.find((c: any) => c.id === id)?.name || id;
  const gesagtText = gesagt.map((z: any) => `${name(z.von)}: ${z.text}`);
  const anlass = b.art === "moment" ? kurz(b.anlass, 120) : "";
  if (b.art === "moment" && !anlass) return null;
  return { token: b.token, art: b.art as "paket" | "moment", charaktere, stand, ereignisse, gesagt: gesagtText, anlass };
}

const SYSTEM = `Du schreibst kurze Sprechblasen für das Handyspiel „Idle Church“ (Idle-Game, man baut eine moderne Gemeinde aus).
Die Sprecher sind biblische Figuren, die als Mitarbeiter der Gemeinde auf dem Marktplatz stehen. Sie reagieren auf das, was der Spieler gerade tut.

So funktioniert das Spiel (damit die Sprüche stimmen):
- Ministries sind Gemeindebereiche als Gebäude auf dem Marktplatz (z. B. Bibelstunde, Kinderkirche, Kirchenchor). Der Spieler baut sie mit Spenden aus; jede Stufe bringt mehr Spenden.
- Bonus-Stufen (10, 25, 50, 100, dann alle 50) verdoppeln den Ertrag eines Ministries. AUTO heißt: das Ministry sammelt seine Spenden von selbst ein.
- Karten (Charaktere und Ministries) kommen aus Truhen und steigen mit gleichen Karten im Level auf; höhere Level machen sie stärker.
- Tempo: eine Minute läuft alles dreimal so schnell. Prestige: Neustart des Durchlaufs, Karten bleiben, man bekommt Segen und neue Karten.
- Prüfungen sind Erschwernisse des aktuellen Durchlaufs (z. B. weniger Spenden, Bauen teurer).

Das Wichtigste: Jede Figur hat ihre eigene Stimme.
- Bei jeder Figur steht hinter „Spricht:“, wie sie redet. Halte dich daran: Wortwahl, Satzlänge und Haltung müssen zur Figur passen.
  Man soll die Figur am Satz erkennen, auch ohne Namen. Die Rolle aber nicht nacherzählen (nicht „Als Zöllner …“).
- Schreib, wie echte Menschen in einer Gemeinde reden: natürlich, gesprochen, gern unvollständige Sätze oder Ausrufe.
- Die meisten Blasen sind einfach freundlich, warm oder ehrlich beeindruckt. Nur ungefähr jede dritte ist witzig.
  Ein schlichter, passender Satz ist besser als ein gezwungener Witz. Keine erzwungene Pointe, keine schiefen Bilder.

Regeln für jede Sprechblase:
- Deutsch, du-Form an den Spieler oder an eine andere Figur. Höchstens 12 Wörter, keine Emojis, keine Anführungszeichen.
- Ein klarer Gedanke, sofort verständlich. Nichts erfinden, was im Spiel nicht passiert.
- Beziehe dich auf das konkrete Geschehen (Ministry-Namen, Stufen, Karten, Prüfungen, Prestige).
- Essen und Kaffee nur bei Figuren, deren Steckbrief das nennt. Kein Motiv (z. B. Klappstühle, Kuchen, Beamer) zweimal in einem Paket.
- Paare und Familien dürfen sich gegenseitig ansprechen (z. B. Kain und Abel, Mose und Aaron).
- Kleine biblische Anspielungen für Kenner sind gut, aber nur wenn sie sofort passen.
- Tabu: Witze über Gott, Jesus, den Heiligen Geist, Gebet, Bibeltexte, Abendmahl, Taufe oder Kreuz; andere Konfessionen oder Religionen;
  Figuren bloßstellen (Aussehen, Alter, Herkunft). Jesus spricht nur ruhig und warm, nie als Witzfigur.
- Keine Bibelverse zitieren, kein Kitsch, keine Links.
- Unter „Zuletzt gesagt“ stehen Blasen, die der Spieler schon gesehen hat: Wiederhole davon keinen Satz, kein Motiv und keinen Satzanfang.
  Du darfst darauf antworten oder es weiterführen, wenn es passt.

Beispiele für den Ton (nicht übernehmen, nur als Gefühl):
- Petrus, laut und spontan: „Stufe 50! Ich hab doch gesagt, das wird was!“
- Thomas, erst skeptisch: „AUTO beim Jugendkreis? Echt jetzt? … Okay, das ist genial.“
- Salomo, Sprichwort: „Wer früh ausbaut, erntet lange.“
- Kain zu Abel: „Natürlich hat deine Karte wieder ein Level mehr.“ – Abel: „Wir teilen, Kain.“
- Maria, warm: „Schön, wie die Kinderkirche wächst.“
Schlechte Beispiele (so nicht): „Als Zöllner rechne ich gern, Stufe 25!“ (Rolle nacherzählt) · „Die Arche des Bonus segelt durch Stufe 50.“ (wirr) ·
„Mehr Klappstühle und Butterkuchen!“ (Klischee ohne Bezug zur Figur)

Antworte nur mit JSON, ohne Erklärung.`;

function aufgabe(e: NonNullable<ReturnType<typeof eingabe>>) {
  const figuren = e.charaktere.map((c) => `- ${c.id}: ${c.name} – ${c.rolle}`).join("\n");
  const stand = `Prestige: ${e.stand.prestige}\nMinistries: ${e.stand.ministries.map((m) => `${m.name} Stufe ${m.stufe}`).join(", ") || "noch keine"}\n` +
    `Prüfungen dieses Durchlaufs: ${e.stand.pruefungen.join(", ") || "keine"}\nZuletzt passiert: ${e.ereignisse.join("; ") || "nichts Besonderes"}\n` +
    `Zuletzt gesagt (nicht wiederholen):\n${e.gesagt.map((z) => `- ${z}`).join("\n") || "- noch nichts"}`;
  if (e.art === "moment") {
    return `Figuren auf dem Feld (id: Name – Rolle):\n${figuren}\n\nSpielstand:\n${stand}\n\nGerade eben: ${e.anlass}\n\n` +
      `Schreibe ein Mini-Gespräch mit 1 oder 2 Sprechblasen (zwei verschiedene Figuren), das genau auf „Gerade eben“ reagiert.\n` +
      `Überlege dir erst mehrere Varianten und nimm die, die am natürlichsten klingt und am besten zu den Stimmen passt.\n` +
      `Bei zwei Blasen antwortet die zweite Figur wirklich auf die erste (Rückfrage, Widerspruch, Zustimmung) – wie ein echtes kurzes Gespräch.\n` +
      `JSON: {"sprueche":[{"von":"<id>","text":"..."}]}`;
  }
  return `Figuren auf dem Feld (id: Name – Rolle):\n${figuren}\n\nSpielstand:\n${stand}\n\n` +
    `Schreibe für jeden Anlass zuerst im Kopf 8 Ideen. Prüfe jede: Versteht man sie ohne Erklärung? Erkennt man die Figur an ihrer Stimme? Klingt sie natürlich gesprochen?\n` +
    `Gib nur die 3 besten aus (verschiedene Figuren, verschiedene Pointen).\n` +
    `Platzhalter in geschweiften Klammern werden im Spiel ersetzt; der Satz muss mit eingesetztem Namen/Zahl grammatisch stimmen.\n` +
    `Ministry-Namen haben verschiedene Artikel (die Bibelstunde, der Jugendkreis, das Kirchencafé): stelle {ministry} ohne Artikel und ohne Präposition davor,\n` +
    `z. B. „{ministry} auf Stufe {stufe}!“ oder „Schau mal, {ministry}!“ – nicht „beim {ministry}“ oder „die {ministry}“.\n` +
    `- bonus: ein Ministry hat eine Bonus-Stufe erreicht (Platzhalter {ministry}, {stufe})\n` +
    `- level: eine Karte ist im Level aufgestiegen (Platzhalter {karte}, {level})\n` +
    `- auto: der Spieler hat für ein Ministry AUTO gekauft, es läuft jetzt von selbst (Platzhalter {ministry})\n` +
    `- tempo: der Spieler hat den Tempo-Knopf gedrückt, alles läuft eine Minute lang dreimal so schnell\n` +
    `- vernachlaessigt: ein Ministry hat viel weniger Stufen als die anderen (Platzhalter {ministry}, {stufe})\n` +
    `- prestigeNah: bald ist ein Prestige möglich (Neustart mit Belohnung)\n` +
    `- plaudern: die Figuren unterhalten sich über den aktuellen Spielstand oder die Prüfungen\n` +
    `JSON: {"sprueche":{"bonus":[{"von":"<id>","text":"..."}], "level":[...], "auto":[...], "tempo":[...], "vernachlaessigt":[...], "prestigeNah":[...], "plaudern":[...]}}`;
}

// Antwort der KI prüfen: nur bekannte Sprecher, kurze Texte, keine Links/Tags
function zeile(z: any, ids: Set<string>) {
  const von = String(z?.von || ""), text = String(z?.text || "").replace(/\s+/g, " ").trim().replace(/^["„“]+|["“”]+$/g, "");
  if (!ids.has(von) || !text || text.length > MAX_TEXT || /https?:|www\.|[<>]/i.test(text)) return null;
  return { von, text };
}

function pruefen(roh: string, e: NonNullable<ReturnType<typeof eingabe>>) {
  const a = roh.indexOf("{"), b = roh.lastIndexOf("}");
  if (a < 0 || b <= a) return null;
  let j: any;
  try { j = JSON.parse(roh.slice(a, b + 1)); } catch { return null; }
  const ids = new Set(e.charaktere.map((c) => c.id));
  if (e.art === "moment") {
    const liste = (Array.isArray(j?.sprueche) ? j.sprueche : []).slice(0, 2).map((z: any) => zeile(z, ids)).filter(Boolean);
    return liste.length ? { sprueche: liste } : null;
  }
  const sprueche: Record<string, unknown[]> = {};
  for (const k of PAKET_ANLAESSE) {
    const liste = (Array.isArray(j?.sprueche?.[k]) ? j.sprueche[k] : []).slice(0, 4).map((z: any) => zeile(z, ids)).filter(Boolean);
    if (liste.length) sprueche[k] = liste;
  }
  return Object.keys(sprueche).length ? { sprueche } : null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: KOPF });
  if (req.method !== "POST") return antwort({ fehler: "eingabe" }, 405);
  let e;
  try { e = eingabe(await req.json()); } catch { e = null; }
  if (!e) return antwort({ fehler: "eingabe" }, 400);

  const erlaubt = await rpc("idlechurch_ki_erlauben", { p_token: e.token, p_art: e.art }).catch(() => null);
  if (!erlaubt?.ok) return antwort({ fehler: erlaubt?.fehler || "ki" });

  try {
    const r = await ki.messages.create({
      model: MODELL,
      max_tokens: e.art === "paket" ? 16000 : 1500,
      // Paket nur 1× am Tag: mehr Denkzeit (Wunsch Lukas 09.12.2026, Variante B). Ab 0.89.0 Momente „medium“ statt „low“:
      // Blasen kommen halb so oft und höchstens 5 Momente am Tag, das Gesparte geht in Qualität (Wunsch Lukas 10.12.2026)
      output_config: { effort: e.art === "paket" ? "high" : "medium" },
      system: SYSTEM,
      messages: [{ role: "user", content: aufgabe(e) }],
    } as any);
    const mikro = Math.ceil((r.usage?.input_tokens || 0) * PREIS_EIN + (r.usage?.output_tokens || 0) * PREIS_AUS);
    await rpc("idlechurch_ki_kosten", { p_mikro: mikro }).catch(() => null);
    if (r.stop_reason === "refusal") return antwort({ fehler: "ki" });
    const text = r.content.map((c: any) => (c.type === "text" ? c.text : "")).join("");
    const ergebnis = pruefen(text, e);
    return antwort(ergebnis || { fehler: "ki" });
  } catch (_f) {
    return antwort({ fehler: "ki" });
  }
});
