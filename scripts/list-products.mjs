// list-products.mjs
//
// Läuft NUR lokal bei dir. Dein API-Key bleibt auf deinem Rechner — er wird
// nirgendwo hochgeladen oder an mich geschickt. Die Ausgabe (productUid,
// Titel, Vorschau-URLs) enthält kein Geheimnis und kann gefahrlos geteilt
// werden.
//
// Nutzung:
//   export GELATO_API_KEY="dein-sandbox-key"
//   node list-products.mjs
//
// Voraussetzung: Node 18+ (hat fetch eingebaut)

const apiKey = process.env.GELATO_API_KEY;

if (!apiKey) {
  console.error("Bitte zuerst setzen:  export GELATO_API_KEY=dein-sandbox-key");
  process.exit(1);
}

const headers = {
  "Content-Type": "application/json",
  "X-API-KEY": apiKey,
};

async function main() {
  // 1. Stores auflisten
  const storesRes = await fetch("https://ecommerce.gelatoapis.com/v1/stores", { headers });
  const storesData = await storesRes.json();

  if (!storesRes.ok) {
    console.error("Konnte Stores nicht laden:", storesData);
    return;
  }

  const stores = storesData.stores || storesData || [];
  console.log(`Gefundene Stores: ${stores.length}`);

  if (stores.length === 0) {
    console.log("Kein verbundener Store gefunden — versuche stattdessen Templates...");
    const tmplRes = await fetch("https://ecommerce.gelatoapis.com/v1/templates", { headers });
    const tmplData = await tmplRes.json();
    console.log(JSON.stringify(tmplData, null, 2));
    return;
  }

  // 2. Für jeden Store die Produkte holen
  for (const store of stores) {
    const storeId = store.id || store.storeId;
    console.log(`\n--- Store: ${store.name || storeId} (${storeId}) ---`);

    const prodRes = await fetch(
      `https://ecommerce.gelatoapis.com/v1/stores/${storeId}/products`,
      { headers }
    );
    const prodData = await prodRes.json();

    if (!prodRes.ok) {
      console.error("Konnte Produkte nicht laden:", prodData);
      continue;
    }

    console.log(JSON.stringify(prodData, null, 2));
  }
}

main().catch((err) => console.error("Fehler:", err));
