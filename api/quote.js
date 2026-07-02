// /api/quote.js
// Optional: liefert echte Versandkosten/Preise von Gelato für den Checkout,
// bevor die eigentliche Bestellung ausgelöst wird. Gleiches Sicherheitsprinzip
// wie create-order.js — der Key bleibt serverseitig.

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "Nur POST erlaubt." });
    return;
  }

  const apiKey = process.env.GELATO_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Server fehlkonfiguriert: GELATO_API_KEY fehlt." });
    return;
  }

  try {
    const gelatoRes = await fetch("https://order.gelatoapis.com/v4/orders:quote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": apiKey,
      },
      body: JSON.stringify(req.body),
    });
    const data = await gelatoRes.json();
    res.status(gelatoRes.status).json(data);
  } catch (err) {
    res.status(502).json({ error: "Gelato war nicht erreichbar.", details: String(err) });
  }
}
