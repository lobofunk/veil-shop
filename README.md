# veil — Demo-Onlineshop (dunkel / Goth-lite)

Ein voll funktionsfähiger Demo-Shop für Kleidung (Vite + React + Tailwind).
Dunkler, leicht gotischer Stil — schwere Serif-Display-Schrift, Oxblood-Akzent,
feines Film-Grain. Inhalte sind **Platzhalter**: Produktbilder sind frei
nutzbare **Stock-Fotos** (Pexels) in `public/products/`, Texte sind Platzhalter.
Der Checkout ist **simuliert** (Sandbox — keine echte Zahlung).

## Lokal starten

```bash
npm install
npm run dev
```

Dann die angezeigte URL öffnen (Standard: http://localhost:5173).

## Funktionen

- **Katalog** mit Kategorien (Oberteile, Outerwear, Hosen, Accessoires), Sortierung
  und Live-**Suche**
- **Produktkarten** mit Hover-Quick-Add (Größe direkt aus dem Grid), Farb-Swatches,
  Badges (Neu / Bestseller / Limitiert) und **Wunschliste** (Herz)
- **Schnellansicht** (Drawer) mit Farb-/Größenwahl, Mengenwähler und Größentabelle
- **Warenkorb** mit Mengen-Steuerung, **Gratis-Versand-Fortschrittsbalken**,
  **Gutscheincodes** (`GOTH10` = 10 %, `NIGHT15` = 15 %)
- **Checkout** in 3 Schritten (Adresse → Versand → Zahlung) + Bestätigung
- **Toaster**-Benachrichtigungen, ESC schließt Overlays, Body-Scroll-Lock,
  responsive, `prefers-reduced-motion`-Support

## Inhalte anpassen

Alles Inhaltliche steckt in `src/catalog.js`:

- `BRAND` — Markenname (aktuell „veil")
- `PRODUCTS` — Produkte (Name, Typ, Kategorie, Preis, Farben, Größen, Badge, Text)
- `PROMOS` — Gutscheincodes, `FREE_SHIPPING` — Gratis-Versand-Schwelle

Jedes Produkt hat ein `image` (Stock-Foto in `public/products/<id>.jpg`). Fehlt
ein Bild, fällt der Shop automatisch auf die generierte SVG-Illustration
(`src/GarmentArt.jsx`, je `type`: `tee`/`hoodie`/`jacket`/`pants`/`cap`/`bag`)
zurück. Eigene/echte Produktfotos einfach unter gleichem Pfad ersetzen.

## Projektstruktur

```
src/
  OceansShop.jsx   Shop-UI (Nav, Hero, Grid, QuickView, Wunschliste, Cart, Checkout)
  catalog.js       Produkt- & Shopdaten (Platzhalter)
  GarmentArt.jsx   generierte SVG-Kleidungsgrafiken
  index.css        Dark-Theme, Fonts, Grain, Animationen
  main.jsx         React-Einstieg
```

---

## Optional / später: echte Print-on-Demand-Anbindung

In `api/` liegt ein generischer Server-Proxy (Vercel-Functions) zur Gelato
Order API, der einen API-Key serverseitig hält. Aktuell **nicht** mit dem Shop
verbunden — Grundlage, falls der Demo-Shop später an echte Produktion (z. B.
Gelato-Sandbox) angebunden werden soll. `scripts/list-products.mjs` listet dazu
lokal die Gelato-Stores/Produkte.
