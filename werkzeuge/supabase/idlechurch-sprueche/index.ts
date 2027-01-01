// Edge Function „idlechurch-sprueche“ (Projekt „manna“): stillgelegt ab 1.40.0 (Wunsch Lukas 01.01.2027, KI-Sprechblasen raus).
// Alte App-Versionen bekommen { fehler: 'aus' } und fragen an dem Tag nicht weiter. Kein KI-Aufruf, kein Schlüssel nötig.
const KOPF = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};
Deno.serve((anfrage) => new Response(anfrage.method === 'OPTIONS' ? null : JSON.stringify({ fehler: 'aus' }), { headers: KOPF }));
