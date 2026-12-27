export default async function handler(req, res) {
  const BIN_ID = "6b2c418927a63f3294d6f2f4";
  const MASTER_KEY = "$2a$10$l.TNDc9msypol9LcPfSm8.qDnJtjulwbAe2UMdVCuUBKQMlx5Z6um";
  const ADMIN_PASSWORD = "12356790";

  if (!BIN_ID || !MASTER_KEY) {
    return res.status(500).json({ error: "Не заданы JSONBIN_ID / JSONBIN_KEY в Vercel" });
  }

  if (req.method === "GET") {
    const r = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}/latest`, {
      headers: { "X-Master-Key": MASTER_KEY },
      cache: "no-store"
    });
    const json = await r.json();
    const rec = json.record || {};
    return res.status(200).json({
      profiles: rec.profiles || {},
      leaderboardIds: Array.isArray(rec.leaderboardIds) ? rec.leaderboardIds : [],
      manualOrderIds: Array.isArray(rec.manualOrderIds) ? rec.manualOrderIds : [],
      matches: Array.isArray(rec.matches) ? rec.matches : [],
      maps: rec.maps && typeof rec.maps === "object" ? rec.maps : {},
      customMaps: Array.isArray(rec.customMaps) ? rec.customMaps : []
    });
  }

  if (req.method === "POST") {
    const { password, state, verifyOnly } = req.body || {};
    if (!ADMIN_PASSWORD || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: "Неверный пароль админа" });
    }
    if (verifyOnly) {
      return res.status(200).json({ ok: true });
    }

    const r = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": MASTER_KEY
      },
      body: JSON.stringify(state)
    });

    if (!r.ok) {
      return res.status(500).json({ error: "Не удалось записать в JSONBin" });
    }
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: "Method not allowed" });
}
