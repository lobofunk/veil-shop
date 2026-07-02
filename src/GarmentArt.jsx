import React, { useId } from "react";

/* Stilisierte Platzhalter-Grafiken für Kleidungsstücke.
   Editorial-Look: dunkler Backdrop + Akzent-Glow + Grain + Kleidungs-Silhouette
   in der Produktfarbe. Deterministisch pro Typ/Farbe — sieht bewusst aus,
   nicht wie ein kaputtes Bild. Wird später durch echte Fotos ersetzt. */

function mix(hex, target, t) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const tn = parseInt(target.slice(1), 16);
  const tr = (tn >> 16) & 255, tg = (tn >> 8) & 255, tb = tn & 255;
  r = Math.round(r + (tr - r) * t);
  g = Math.round(g + (tg - g) * t);
  b = Math.round(b + (tb - b) * t);
  return `rgb(${r},${g},${b})`;
}
const lighten = (hex, t) => mix(hex, "#ffffff", t);
const darken = (hex, t) => mix(hex, "#000000", t);

const stitch = { stroke: "rgba(255,255,255,0.16)", strokeWidth: 0.7, strokeDasharray: "2.5 3", fill: "none" };

function Shapes({ type, color }) {
  const fill = color;
  const hi = lighten(color, 0.22);
  const lo = darken(color, 0.35);
  const rim = "rgba(255,255,255,0.14)";
  const common = { fill, stroke: rim, strokeWidth: 1, strokeLinejoin: "round" };

  switch (type) {
    case "hoodie":
      return (
        <g>
          {/* Hood */}
          <path d="M88,42 C96,12 144,12 152,42 L146,58 C136,38 104,38 94,58 Z" fill={lo} stroke={rim} strokeWidth="1" />
          {/* Body */}
          <path d="M82,44 L40,64 L54,108 L84,94 L78,250 L162,250 L156,94 L186,108 L200,64 L158,44 C150,66 90,66 82,44 Z" {...common} />
          {/* Pocket */}
          <path d="M92,150 L148,150 L150,186 L90,186 Z" fill={lo} stroke={rim} strokeWidth="0.8" />
          <path d="M92,150 L148,150" {...stitch} />
          {/* Drawstrings */}
          <line x1="112" y1="58" x2="112" y2="92" stroke={hi} strokeWidth="2" strokeLinecap="round" />
          <line x1="128" y1="58" x2="128" y2="92" stroke={hi} strokeWidth="2" strokeLinecap="round" />
          <line x1="120" y1="70" x2="120" y2="246" {...stitch} />
        </g>
      );
    case "jacket":
      return (
        <g>
          {/* Collar */}
          <path d="M98,40 L120,58 L142,40 L150,48 L120,72 L90,48 Z" fill={lo} stroke={rim} strokeWidth="1" />
          {/* Body */}
          <path d="M82,40 L40,62 L54,106 L84,92 L80,250 L160,250 L156,92 L186,106 L200,62 L158,40 L120,58 Z" {...common} />
          {/* Zipper */}
          <line x1="120" y1="58" x2="120" y2="250" stroke={hi} strokeWidth="2" strokeDasharray="3 3" />
          <rect x="116" y="118" width="8" height="14" rx="1.5" fill={hi} />
          {/* Cuffs */}
          <path d="M50,98 L64,93 M190,98 L176,93" stroke={rim} strokeWidth="1" />
        </g>
      );
    case "pants":
      return (
        <g>
          {/* Waistband */}
          <path d="M84,40 L156,40 L158,60 L82,60 Z" fill={lo} stroke={rim} strokeWidth="1" />
          {/* Legs */}
          <path d="M82,58 L158,58 L150,252 L124,252 L120,120 L116,252 L90,252 Z" {...common} />
          <line x1="120" y1="64" x2="120" y2="118" {...stitch} />
          {/* Button */}
          <circle cx="120" cy="50" r="2.4" fill={hi} />
          {/* Side seams */}
          <line x1="98" y1="62" x2="100" y2="248" {...stitch} />
          <line x1="142" y1="62" x2="140" y2="248" {...stitch} />
        </g>
      );
    case "cap":
      return (
        <g>
          {/* Crown */}
          <path d="M66,150 C66,104 174,104 174,150 Z" {...common} />
          {/* Panels */}
          <path d="M120,108 L120,150 M93,112 C95,130 95,140 96,150 M147,112 C145,130 145,140 144,150" {...stitch} />
          {/* Brim */}
          <path d="M150,150 C188,150 206,166 200,176 L150,166 Z" fill={lo} stroke={rim} strokeWidth="1" />
          {/* Button */}
          <circle cx="120" cy="108" r="3" fill={hi} />
        </g>
      );
    case "bag":
      return (
        <g>
          {/* Handles */}
          <path d="M96,124 C96,86 122,86 122,124 M118,124 C118,86 144,86 144,124" fill="none" stroke={hi} strokeWidth="3" strokeLinecap="round" />
          {/* Body */}
          <path d="M74,122 L166,122 L174,250 L66,250 Z" {...common} />
          <line x1="74" y1="138" x2="166" y2="138" {...stitch} />
        </g>
      );
    case "tee":
    default:
      return (
        <g>
          <path d="M120,40 C108,40 97,35 80,30 L34,52 L48,98 L88,82 L74,250 L166,250 L152,82 L192,98 L206,52 L160,30 C143,35 132,40 120,40 Z" {...common} />
          <path d="M101,38 C108,44 132,44 139,38" fill="none" stroke={rim} strokeWidth="1" opacity="0.6" />
          <line x1="120" y1="58" x2="120" y2="246" {...stitch} />
          <path d="M44,92 L54,98 M196,92 L186,98" stroke={rim} strokeWidth="1" />
        </g>
      );
  }
}

export default function GarmentArt({ type = "tee", color = "#1b1b20", style, className }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 240 290" style={{ width: "100%", height: "100%", display: "block", ...style }} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`bg-${uid}`} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#1b1b20" />
          <stop offset="60%" stopColor="#101013" />
          <stop offset="100%" stopColor="#0a0a0c" />
        </radialGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="46%" r="42%">
          <stop offset="0%" stopColor="var(--accent-glow)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <filter id={`grain-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" />
          <feComponentTransfer><feFuncA type="linear" slope="0.05" /></feComponentTransfer>
          <feComposite operator="over" in2="SourceGraphic" />
        </filter>
      </defs>

      <rect width="240" height="290" fill={`url(#bg-${uid})`} />
      <rect width="240" height="290" fill={`url(#glow-${uid})`} />

      <g filter={`url(#grain-${uid})`}>
        <Shapes type={type} color={color} />
      </g>

      {/* dezenter Marken-Tag am Kragen */}
      <rect x="113" y="50" width="14" height="6" rx="1" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.7" />
    </svg>
  );
}
