// Site view counter — Vercel serverless function backed by Upstash Redis (REST API).
// GET  /api/views  -> current count
// POST /api/views  -> +1, returns new count
// The counter starts at BASE (Sam's previous Behance view count).

const BASE = 391;
const KEY = "portfolio:views";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(commands) {
  const r = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
  });
  if (!r.ok) throw new Error(`redis ${r.status}`);
  return r.json();
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!URL_ || !TOKEN) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: "storage not configured" }));
  }
  try {
    const bump = req.method === "POST";
    const out = await redis([
      ["SET", KEY, String(BASE), "NX"],
      bump ? ["INCR", KEY] : ["GET", KEY],
    ]);
    const views = parseInt(out[1].result, 10);
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ views }));
  } catch (e) {
    res.statusCode = 502;
    res.end(JSON.stringify({ error: "storage unavailable" }));
  }
};
