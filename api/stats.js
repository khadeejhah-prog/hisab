// Hisab — founder dashboard data. GET /api/stats?key=FOUNDER_KEY
// Reads the anonymous event rows back from the Google Sheet (via the same Apps Script web app as LOG_URL).
// Set FOUNDER_KEY in Vercel to any passcode you like; the dashboard page asks for it.
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  const key = process.env.FOUNDER_KEY, url = process.env.LOG_URL;
  const given = (req.query && req.query.key) || "";
  if (!key) return res.status(500).json({ error: "FOUNDER_KEY is not set in Vercel → Settings → Environment Variables." });
  if (given !== key) return res.status(401).json({ error: "Wrong passcode." });
  if (!url) return res.status(500).json({ error: "LOG_URL is not set, so nothing is being recorded yet. See README step 6." });
  try {
    const r = await fetch(url + (url.includes("?") ? "&" : "?") + "rows=1&key=" + encodeURIComponent(key), { redirect: "follow" });
    const text = await r.text();
    let data; try { data = JSON.parse(text); } catch { return res.status(502).json({ error: "The sheet script did not return data. Re-deploy the Apps Script with the new code (tools/apps-script.gs).", raw: text.slice(0, 200) }); }
    return res.status(200).json({ ok: true, rows: data.rows || [], fetched: new Date().toISOString() });
  } catch (e) { return res.status(502).json({ error: String(e.message || e) }); }
};
