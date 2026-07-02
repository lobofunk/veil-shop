// /api/create-order.js
// Läuft als Vercel Serverless Function. Hält den Gelato API-Key serverseitig
// (als Umgebungsvariable) und reicht Bestellungen sicher an Gelato weiter.
// Der Key taucht dadurch nie im Browser-Code des Shops auf.

export default async function handler(req, res) {
  // CORS: erlaubt Anfragen vom Shop-Frontend (Domain bei Bedarf einschränken)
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

  const order = req.body;

  // Minimale Validierung, bevor wir an Gelato weiterreichen
  if (!order || !Array.isArray(order.items) || order.items.length === 0) {
    res.status(400).json({ error: "Bestellung enthält keine Artikel." });
    return;
  }
  if (!order.shippingAddress) {
    res.status(400).json({ error: "Lieferadresse fehlt." });
    return;
  }

  try {
    const gelatoRes = await fetch("https://order.gelatoapis.com/v4/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": apiKey,
      },
      body: JSON.stringify(order),
    });

    const data = await gelatoRes.json();
    res.status(gelatoRes.status).json(data);
  } catch (err) {
    res.status(502).json({ error: "Gelato war nicht erreichbar.", details: String(err) });
  }
}
