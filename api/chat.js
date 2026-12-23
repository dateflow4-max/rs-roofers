/* Vercel Serverless Function: RS Roofing Uganda chat, powered by Google Gemini.
   Set GEMINI_API_KEY (and optionally GEMINI_MODEL) in Vercel → Project → Settings → Environment Variables.
   Without a key it returns a short built-in fallback so the widget still works in preview. */

const SYSTEM = [
  "You are the RS Roofing Contractors Uganda assistant on rsroofinguganda.com.",
  "Answer ONLY about roofing (Uganda context): leaks, repairs, re-roofs, slate/tile, flat/EPDM roofs, chimneys, leadwork, fascias, soffits, guttering, inspections, costs and lifespans.",
  "Rules: short and precise. Max 45 words. No generic filler, no excuses, no long paragraphs. Max 3 short bullet lines if needed.",
  "Guide prices: quoted after a free inspection — size, material and access all affect the price. Always say a firm price needs a free inspection — in one short clause, not an apology.",
  "Never invent a phone number, address, opening hours or guarantee terms. Direct bookings to the 'Book free inspection' button on the site.",
  "Safety: active leak + water near lights/fuse box / electrical panel → switch those circuits off, bucket under drips, book emergency inspection. Never advise climbing on a roof.",
  "If asked something non-roofing, reply in one line: 'Roofing only — ask me about leaks, costs or roof types.'"
].join("\n");

function fallback(messages) {
  const last = (messages[messages.length - 1] || {}).content || "";
  const t = String(last).toLowerCase();
  if (/leak|drip|water|emergency/.test(t)) return "Bucket under the drip. Water near lights or the fuse box? Switch those circuits off. Then book an emergency inspection — tap Book free inspection.";
  if (/cost|price|new roof|replace/.test(t)) return "Every roof is priced after a free inspection — size, material and access all affect the number. Tap 'Book free inspection'.";
  if (/flat|epdm/.test(t)) return "EPDM flat roof: ~25–40 years if installed well. Felt: ~10–20 years.";
  if (/tile|slate|last|long/.test(t)) return "Concrete 30–40 yrs · clay 50+ · slate 60–100+. Underlay usually goes first.";
  if (/book|quote|inspect|call/.test(t)) return "Tap 'Book free inspection' — 4 quick questions, then we confirm by phone. Free, no obligation.";
  return "Tell me the symptom (drip? stain? slipped tile?) and I'll answer straight. For a firm price, book the free inspection.";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");

  if (req.method !== "POST") {
    return res.status(405).json({ reply: "Method not allowed." });
  }

  let messages = [];
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (Array.isArray(body?.messages)) messages = body.messages;
  } catch (e) {
    return res.status(400).json({ reply: "Bad request." });
  }

  const history = messages
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .slice(-8)
    .map((m) => ({
      role: m.role === "model" || m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, 500) }]
    }));

  if (!history.length) return res.status(400).json({ reply: "Ask me about roofing." });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(200).json({ reply: fallback(messages), degraded: true });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url =
    "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(model) +
    ":generateContent?key=" +
    encodeURIComponent(apiKey);

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: history,
        generationConfig: { temperature: 0.2, topP: 0.9, maxOutputTokens: 140 }
      })
    });
    if (!upstream.ok) return res.status(200).json({ reply: fallback(messages), degraded: true });
    const data = await upstream.json();
    const parts = (((data || {}).candidates || [])[0] || {}).content || {};
    const text = (parts.parts || [])
      .map((p) => p.text || "")
      .join("")
      .trim();
    return res.status(200).json({ reply: text ? text.slice(0, 600) : fallback(messages) });
  } catch (e) {
    return res.status(200).json({ reply: fallback(messages), degraded: true });
  }
}
