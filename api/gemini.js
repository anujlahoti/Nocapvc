// Vercel serverless proxy for the AI founder interview.
// Keeps the Gemini key server-side (set GEMINI_API_KEY in Vercel; never use a REACT_APP_ name).
// Only callers holding a valid, unused interview token can reach Gemini.

const MODEL = 'gemini-2.0-flash';
const MAX_TURNS = 40;
const MAX_CHARS_PER_TURN = 12000;
const ALLOWED_ORIGINS = ['https://www.nocapvc.in', 'https://nocapvc.in'];

module.exports = async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (origin && !ALLOWED_ORIGINS.includes(origin)) return res.status(403).json({ error: 'forbidden_origin' });

  const key = process.env.GEMINI_API_KEY;
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!key || !scriptUrl) return res.status(500).json({ error: 'server_not_configured' });

  const { token, contents } = req.body || {};
  if (typeof token !== 'string' || token.length < 8 || token.length > 200) {
    return res.status(401).json({ error: 'invalid_token' });
  }
  if (!Array.isArray(contents) || contents.length === 0 || contents.length > MAX_TURNS) {
    return res.status(400).json({ error: 'bad_request' });
  }
  for (const c of contents) {
    const ok = c && (c.role === 'user' || c.role === 'model') && Array.isArray(c.parts) &&
      c.parts.length === 1 && typeof c.parts[0].text === 'string' && c.parts[0].text.length <= MAX_CHARS_PER_TURN;
    if (!ok) return res.status(400).json({ error: 'bad_request' });
  }

  try {
    const v = await fetch(`${scriptUrl}?token=${encodeURIComponent(token)}`, { redirect: 'follow' });
    const verdict = await v.json();
    if (!verdict || verdict.valid !== true) return res.status(401).json({ error: 'invalid_token' });
  } catch {
    return res.status(502).json({ error: 'token_check_failed' });
  }

  try {
    const g = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
        }),
      }
    );
    const data = await g.json();
    if (!g.ok) return res.status(g.status === 429 ? 429 : 502).json({ error: 'upstream_error' });
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: 'upstream_error' });
  }
};
