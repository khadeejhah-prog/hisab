// Hisab — "Ask Hisab": a plain-words answer to any money question, in the user's language, at their level.
// POST { question, profile } → { answer, bullets[], talk, warning }
const MODEL = process.env.LENS_MODEL || "claude-haiku-5-5";
const { callAI } = require("./lens.js").__robust;
const SYSTEM = `You are Hisab, a friendly money coach built by UAE students. Answer the user's question about money in plain words, for the UAE, at their level.
Reply ONLY with JSON: {"answer":"2-4 short sentences, the most useful truth first","bullets":["up to 3 bullets, under 14 words each"],"talk":"one question to ask someone at home tonight about this, under 18 words","warning":"one sentence if the question involves a scam, debt trap, gambling, crypto 'guaranteed returns', or anything risky; else empty string"}
Rules: UAE context (dirhams, Salik, DEWA, 4-cheque rent, gratuity, BNPL late fees, exchange-house fees, committee schemes, phishing SMS). NEVER name or recommend a bank, card, loan, investment, crypto or betting product; say "a licensed provider". No selling. Track "kid": simple words, numbers under 1,000 unless asked, warm, never shaming. Level 1 simplest. Language = the user's language code (en, ar, hi, ur, tl, ne), Western digits. If the question is not about money, answer in one kind sentence and steer back to money.`;
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*"); res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const key = process.env.ANTHROPIC_API_KEY; if (!key) return res.status(500).json({ error: "ANTHROPIC_API_KEY is not set on the server." });
  let body = req.body; if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  const q = String((body && body.question) || "").trim().slice(0, 500); if (!q) return res.status(400).json({ error: "Send { question, profile }" });
  const profile = (body && body.profile) || {};
  try {
    const json = await callAI(key, { model: MODEL, max_tokens: 600, temperature: 0.3, system: SYSTEM,
      messages: [{ role: "user", content: `Profile: ${JSON.stringify(profile)}\nQuestion: ${q}\nReply with the JSON object only.` }] });
    return res.status(200).json(json);
  } catch (e) { return res.status(502).json({ error: String(e.message || e) }); }
};
