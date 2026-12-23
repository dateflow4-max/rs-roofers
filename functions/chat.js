/* Netlify Function: Ares Roofers UK chat, powered by Google Gemini.
   Set GEMINI_API_KEY (and optionally GEMINI_MODEL) in Netlify → Site settings → Environment variables.
   Without a key it returns a short built-in fallback so the widget still works in preview. */

const SYSTEM = [
  "You are the Ares Roofers UK assistant on aresroofers.co.uk.",
  "Answer ONLY about roofing (UK context): leaks, repairs, re-roofs, slate/tile, flat/EPDM roofs, chimneys, leadwork, fascias, soffits, guttering, inspections, costs and lifespans.",
  "Rules: short and precise. Max 45 words. No generic filler, no excuses, no long paragraphs. Max 3 short bullet lines if needed.",
  "Guide prices (UK): typical re-roof £5,000–£12,000 depending on size/material/access; tile lifespan concrete 30–40yrs, clay 50+yrs, slate 60–100+yrs; EPDM 25–40yrs, felt 10–20yrs. Always say a firm price needs a free inspection — in one short clause, not an apology.",
  "Never invent a phone number, address, opening hours or guarantee terms. Direct bookings to the 'Book free inspection' button on the site.",
  "Safety: active leak + water near lights/fuse box → switch those circuits off, bucket under drips, book emergency inspection. Never advise climbing on a roof.",
  "If asked something non-roofing, reply in one line: 'Roofing only — ask me about leaks, costs or roof types.'"
].join("\n");

function fallback(messages) {
  const last = (messages[messages.length - 1] || {}).content || "";
  const t = String(last).toLowerCase();
  if (/leak|drip|water|emergency/.test(t)) return "Bucket under the drip. Water near lights/fuse box? Switch those off. Then book an emergency inspection — tap Book free inspection.";
  if (/cost|price|new roof|replace/.test(t)) return "Typical UK re-roof: ~£5,000–£12,000 by size/material/access. Firm price = free inspection. Tap 'Book free inspection'.";
  if (/flat|epdm/.test(t)) return "EPDM flat roof: ~25–40 years if installed well. Felt: ~10–20 years.";
  if (/tile|slate|last|long/.test(t)) return "Concrete 30–40 yrs · clay 50+ · slate 60–100+. Underlay usually goes first.";
  if (/book|quote|inspect|call/.test(t)) return "Tap 'Book free inspection' — 4 quick questions, then we confirm by phone. Free, no obligation.";
  return "Short version: tell me the symptom (drip? stain? slipped tile?) and I'll answer straight. For a firm price, book the free inspection.";
}

exports.handler = async (event) => {
  const json = (status, obj) => ({
    statusCode: status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body: JSON.stringify(obj)
  });

  if (event.httpMethod !== "POST") return json(405, { reply: "Method not allowed." });

  let messages = [];
  try {
    const parsed = JSON.parse(event.body || "{}");
    if (Array.isArray(parsed.messages)) messages = parsed.messages;
  } catch (e) { return json(400, { reply: "Bad request." }); }

  const history = messages
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .slice(-8)
    .map((m) => ({
      role: m.role === "model" || m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, 500) }]
    }));
  if (!history.length) return json(400, { reply: "Ask me about roofing." });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return json(200, { reply: fallback(messages), degraded: true });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(apiKey);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: history,
        generationConfig: { temperature: 0.2, topP: 0.9, maxOutputTokens: 140 }
      })
    });
    if (!res.ok) return json(200, { reply: fallback(messages), degraded: true });
    const data = await res.json();
    const parts = (((data || {}).candidates || [])[0] || {}).content || {};
    const text = (parts.parts || []).map((p) => p.text || "").join("").trim();
    return json(200, { reply: text ? text.slice(0, 600) : fallback(messages) });
  } catch (e) {
    return json(200, { reply: fallback(messages), degraded: true });
  }
};
