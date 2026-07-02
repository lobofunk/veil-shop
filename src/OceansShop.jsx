import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  ShoppingBag, X, Plus, Minus, Heart, Search, ChevronLeft, ChevronRight,
  Check, ArrowRight, Truck, SlidersHorizontal,
} from "lucide-react";
import GarmentArt from "./GarmentArt.jsx";
import { PRODUCTS, CATEGORIES, SIZE_CHART, PROMOS, BRAND, FREE_SHIPPING } from "./catalog.js";

/* --------------------------------- helpers -------------------------------- */

const disp = (size, weight = 500, italic = false) => ({
  fontFamily: "'Cormorant Garamond', serif", fontSize: `${size}px`, fontWeight: weight,
  fontStyle: italic ? "italic" : "normal", lineHeight: 1.05,
});
const mono = (size = 11, ls = "0.14em") => ({
  fontFamily: "'Space Mono', monospace", fontSize: `${size}px`, letterSpacing: ls, textTransform: "uppercase",
});
const fmt = (n) => `${n.toFixed(2).replace(".", ",")} €`;

function useEsc(active, cb) {
  useEffect(() => {
    if (!active) return;
    const h = (e) => e.key === "Escape" && cb();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, cb]);
}

/* Scroll-Reveal: Element wird sichtbar, sobald es in den Viewport scrollt. */
function useReveal() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setInView(true); return; }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

function revealStyle(inView, delay = 0, dist = 22) {
  return {
    opacity: inView ? 1 : 0,
    transform: inView ? "none" : `translateY(${dist}px)`,
    transition: `opacity 760ms cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform 760ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
  };
}

/* Produktbild: echtes Foto, sonst SVG-Illustration als Fallback (onError). */
function Garment({ product, colorHex }) {
  const [failed, setFailed] = useState(false);
  if (product.image && !failed) {
    return (
      <img
        src={import.meta.env.BASE_URL.replace(/\/$/, "") + product.image}
        alt={product.name}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    );
  }
  return <GarmentArt type={product.type} color={colorHex || product.colors[0].hex} />;
}

/* ------------------------------- small atoms ------------------------------ */

function Badge({ children }) {
  const oxblood = children === "Bestseller";
  return (
    <span style={{
      ...mono(8, "0.16em"), padding: "4px 8px",
      background: oxblood ? "var(--accent)" : "var(--ink)",
      color: oxblood ? "var(--ink)" : "var(--bg)",
    }}>{children}</span>
  );
}

function Swatches({ colors, active, onPick, size = 16 }) {
  return (
    <div className="flex items-center gap-1.5">
      {colors.map((c, i) => (
        <button
          key={c.name}
          onClick={(e) => { e.stopPropagation(); onPick(i); }}
          title={c.name}
          aria-label={c.name}
          style={{
            width: size, height: size, borderRadius: "50%", background: c.hex,
            border: `1px solid ${active === i ? "var(--ink)" : "var(--line-strong)"}`,
            outline: active === i ? "2px solid var(--bg)" : "none", outlineOffset: -3,
            boxShadow: active === i ? "0 0 0 1px var(--ink)" : "none",
          }}
        />
      ))}
    </div>
  );
}

function Qty({ value, dec, inc, small }) {
  const p = small ? "6px 8px" : "8px 11px";
  return (
    <div className="inline-flex items-center" style={{ border: "1px solid var(--line-strong)" }}>
      <button style={{ padding: p }} onClick={dec} aria-label="Weniger"><Minus size={small ? 11 : 13} /></button>
      <span style={{ ...mono(small ? 11 : 12, "0"), minWidth: 22, textAlign: "center" }}>{value}</span>
      <button style={{ padding: p }} onClick={inc} aria-label="Mehr"><Plus size={small ? 11 : 13} /></button>
    </div>
  );
}

/* ------------------------------- product card ----------------------------- */

function ProductCard({ product, onOpen, wishlist, onWish, onQuickAdd, index = 0 }) {
  const [ci, setCi] = useState(0);
  const color = product.colors[ci];
  const wished = wishlist?.has(product.id);
  const avail = product.sizes.filter((s) => !product.soldOut.includes(s));
  const [revRef, inView] = useReveal();

  return (
    <div ref={revRef} className="group" style={{ background: "var(--panel)", position: "relative", display: "flex", flexDirection: "column", ...revealStyle(inView, (index % 4) * 90) }}>
      <button
        onClick={() => onWish(product.id)}
        aria-label="Zur Wunschliste"
        className="absolute z-10"
        style={{ top: 14, right: 14, color: wished ? "var(--accent-soft)" : "var(--ink-soft)" }}
      >
        <Heart size={18} fill={wished ? "var(--accent)" : "none"} />
      </button>

      {product.badge && (
        <div className="absolute z-10" style={{ top: 14, left: 14 }}><Badge>{product.badge}</Badge></div>
      )}

      <div
        role="button" tabIndex={0} onClick={() => onOpen(product)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(product); } }}
        className="text-left cursor-pointer" style={{ position: "relative", overflow: "hidden" }}
      >
        <div style={{ aspectRatio: "4 / 5", transition: "transform 600ms cubic-bezier(0.16,1,0.3,1)" }} className="group-hover:scale-[1.04]">
          <Garment product={product} colorHex={color.hex} />
        </div>
        <span className="sweep" aria-hidden="true" />

        {/* hover quick-add */}
        {avail.length > 0 && (
          <div
            className="absolute inset-x-0 bottom-0 hidden sm:flex items-center justify-center gap-1.5 px-3 py-3 opacity-0 group-hover:opacity-100"
            style={{ transition: "opacity 240ms ease", background: "linear-gradient(to top, rgba(10,10,12,0.92), rgba(10,10,12,0))" }}
          >
            {avail.slice(0, 6).map((s) => (
              <button
                key={s}
                onClick={(e) => { e.stopPropagation(); onQuickAdd(product, s, ci); }}
                style={{ ...mono(9, "0.06em"), padding: "6px 9px", border: "1px solid var(--line-strong)", background: "rgba(20,20,23,0.7)", backdropFilter: "blur(4px)" }}
                className="hover:!bg-[var(--ink)] hover:!text-[var(--bg)]"
              >{s}</button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-4" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="min-w-0 flex-1">
          <button onClick={() => onOpen(product)} className="text-left block w-full">
            <h3 style={disp(20, 600)} className="truncate">{product.name}</h3>
          </button>
          <p style={{ ...mono(9, "0.1em"), color: "var(--ink-faint)" }} className="mt-1">{product.category}</p>
          <div className="mt-2.5"><Swatches colors={product.colors} active={ci} onPick={setCi} /></div>
        </div>
        <p style={mono(12, "0.02em")} className="shrink-0 pt-1">{fmt(product.price)}</p>
      </div>
    </div>
  );
}

/* ------------------------------- product grid ----------------------------- */

function ProductGrid({ products, ...rest }) {
  if (products.length === 0) {
    return (
      <div className="py-28 text-center">
        <p style={disp(28)}>Nichts gefunden.</p>
        <p style={{ color: "var(--ink-soft)" }} className="mt-2 text-sm">Versuch eine andere Kategorie oder Suche.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px" style={{ background: "var(--line)" }}>
      {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} {...rest} />)}
    </div>
  );
}

/* ------------------------------- quick view ------------------------------- */

function QuickView({ product, onClose, onAdd, wished, onWish }) {
  const [ci, setCi] = useState(0);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  useEsc(true, onClose);
  const color = product.colors[ci];

  return (
    <div className="overlay-fade fixed inset-0 z-50" style={{ background: "rgba(5,5,7,0.7)", backdropFilter: "blur(2px)" }} onClick={onClose}>
      <div className="drawer-right fixed right-0 top-0 bottom-0 w-full overflow-y-auto" style={{ maxWidth: 560, background: "var(--bg-2)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 sm:px-8 py-5 sticky top-0 z-10" style={{ background: "var(--bg-2)", borderBottom: "1px solid var(--line)" }}>
          <p style={mono(11)}>Ansicht</p>
          <button onClick={onClose} aria-label="Schließen"><X size={20} /></button>
        </div>

        <div style={{ aspectRatio: "1 / 1", background: "var(--panel)" }}>
          <Garment product={product} colorHex={color.hex} />
        </div>

        <div className="px-6 sm:px-8 py-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              {product.badge && <div className="mb-2"><Badge>{product.badge}</Badge></div>}
              <h2 style={disp(34, 600)}>{product.name}</h2>
              <p style={{ ...mono(9, "0.1em"), color: "var(--ink-faint)" }} className="mt-1.5">{product.category}</p>
            </div>
            <button onClick={() => onWish(product.id)} aria-label="Wunschliste" style={{ color: wished ? "var(--accent-soft)" : "var(--ink-soft)" }} className="pt-1">
              <Heart size={22} fill={wished ? "var(--accent)" : "none"} />
            </button>
          </div>

          <p style={mono(16, "0.02em")} className="mt-4">{fmt(product.price)}</p>
          <p className="mt-4 text-sm" style={{ color: "var(--ink-soft)", lineHeight: 1.7 }}>{product.desc}</p>
          <p style={{ ...mono(9, "0.06em"), color: "var(--ink-faint)" }} className="mt-3">{product.material}</p>

          {/* color */}
          <div className="mt-6">
            <p style={{ ...mono(10), color: "var(--ink-soft)" }} className="mb-2">Farbe — {color.name}</p>
            <Swatches colors={product.colors} active={ci} onPick={setCi} size={22} />
          </div>

          {/* size */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <p style={{ ...mono(10), color: "var(--ink-soft)" }}>Größe</p>
              {product.sizes.length > 1 && (
                <button onClick={() => setGuide((v) => !v)} style={{ ...mono(9), textDecoration: "underline" }}>Größentabelle</button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const out = product.soldOut.includes(s);
                const active = size === s;
                return (
                  <button key={s} disabled={out} onClick={() => setSize(s)}
                    style={{
                      ...mono(11, "0.04em"), padding: "10px 16px",
                      border: `1px solid ${active ? "var(--ink)" : "var(--line-strong)"}`,
                      background: active ? "var(--ink)" : "transparent",
                      color: out ? "var(--ink-faint)" : active ? "var(--bg)" : "var(--ink)",
                      textDecoration: out ? "line-through" : "none", cursor: out ? "not-allowed" : "pointer",
                    }}>{s}</button>
                );
              })}
            </div>

            {guide && (
              <table className="mt-4 w-full" style={{ ...mono(9, "0.02em"), borderCollapse: "collapse" }}>
                <thead><tr style={{ borderBottom: "1px solid var(--line)", color: "var(--ink-soft)" }}>
                  <th className="text-left py-1.5">Größe</th><th className="text-left py-1.5">Brust</th><th className="text-left py-1.5">Länge</th>
                </tr></thead>
                <tbody>
                  {SIZE_CHART.filter((r) => product.sizes.includes(r.size)).map((r) => (
                    <tr key={r.size} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td className="py-1.5">{r.size}</td><td className="py-1.5">{r.chest} cm</td><td className="py-1.5">{r.length} cm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-7 flex items-center gap-4">
            <p style={{ ...mono(10), color: "var(--ink-soft)" }}>Menge</p>
            <Qty value={qty} dec={() => setQty((q) => Math.max(1, q - 1))} inc={() => setQty((q) => q + 1)} />
          </div>

          <button
            onClick={() => size && onAdd(product, size, ci, qty)}
            disabled={!size}
            className="mt-7 w-full py-4 flex items-center justify-center gap-2"
            style={{ background: size ? "var(--ink)" : "var(--panel-2)", color: size ? "var(--bg)" : "var(--ink-faint)", ...mono(12), cursor: size ? "pointer" : "not-allowed" }}
          >
            {size ? <>In den Warenkorb <ArrowRight size={15} /></> : "Größe wählen"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- generic drawer ----------------------------- */

function Drawer({ title, onClose, children, footer, width = 460 }) {
  useEsc(true, onClose);
  return (
    <div className="overlay-fade fixed inset-0 z-50" style={{ background: "rgba(5,5,7,0.7)", backdropFilter: "blur(2px)" }} onClick={onClose}>
      <div className="drawer-right fixed right-0 top-0 bottom-0 w-full flex flex-col" style={{ maxWidth: width, background: "var(--bg-2)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 sm:px-8 py-5" style={{ borderBottom: "1px solid var(--line)" }}>
          <p style={mono(11)}>{title}</p>
          <button onClick={onClose} aria-label="Schließen"><X size={20} /></button>
        </div>
        {children}
        {footer}
      </div>
    </div>
  );
}

/* --------------------------------- cart ----------------------------------- */

function CartBody({ items, onQty, onRemove, onClose }) {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
        <ShoppingBag size={28} style={{ color: "var(--ink-faint)" }} />
        <p style={disp(26)} className="mt-4">Noch leer.</p>
        <p className="mt-1.5 text-sm" style={{ color: "var(--ink-soft)" }}>Füll ihn mit etwas Dunklem.</p>
        <button onClick={onClose} className="mt-6" style={{ ...mono(10), textDecoration: "underline" }}>Weiter stöbern</button>
      </div>
    );
  }
  return (
    <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 flex flex-col gap-6">
      {items.map((it) => (
        <div key={it.key} className="flex gap-4 pb-6" style={{ borderBottom: "1px solid var(--line)" }}>
          <div style={{ width: 70, height: 88, background: "var(--panel)", flexShrink: 0 }}>
            <Garment product={it.product} colorHex={it.color.hex} />
          </div>
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p style={disp(18, 600)}>{it.product.name}</p>
                <p className="mt-0.5" style={{ ...mono(9), color: "var(--ink-soft)" }}>{it.color.name} · {it.size}</p>
              </div>
              <button onClick={() => onRemove(it.key)} aria-label="Entfernen" style={{ color: "var(--ink-soft)" }}><X size={16} /></button>
            </div>
            <div className="flex items-center justify-between mt-2">
              <Qty small value={it.qty} dec={() => onQty(it.key, -1)} inc={() => onQty(it.key, 1)} />
              <p style={mono(12, "0.02em")}>{fmt(it.product.price * it.qty)}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CartFooter({ subtotal, discount, afterDiscount, promo, promoInput, setPromoInput, applyPromo, promoError, onCheckout }) {
  const remaining = Math.max(0, FREE_SHIPPING - afterDiscount);
  const pct = Math.min(100, (afterDiscount / FREE_SHIPPING) * 100);
  return (
    <div className="px-6 sm:px-8 py-6" style={{ borderTop: "1px solid var(--line)" }}>
      {/* free shipping bar */}
      <div className="mb-5">
        <p style={{ ...mono(9, "0.06em"), color: "var(--ink-soft)" }} className="flex items-center gap-1.5 mb-2">
          <Truck size={13} />
          {remaining > 0 ? <>Noch <span style={{ color: "var(--ink)" }}>{fmt(remaining)}</span> bis Gratis-Versand</> : "Gratis-Versand freigeschaltet"}
        </p>
        <div style={{ height: 3, background: "var(--line)" }}>
          <div style={{ height: "100%", width: `${pct}%`, background: "var(--accent)", transition: "width 400ms ease" }} />
        </div>
      </div>

      {/* promo */}
      <div className="flex gap-2 mb-4">
        <input
          value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
          placeholder="Gutscheincode" onKeyDown={(e) => e.key === "Enter" && applyPromo()}
          style={{ ...mono(10, "0.04em"), flex: 1, padding: "10px 12px", background: "var(--panel)", border: "1px solid var(--line-strong)", color: "var(--ink)" }}
        />
        <button onClick={applyPromo} style={{ ...mono(10), padding: "0 16px", border: "1px solid var(--line-strong)" }}>Anwenden</button>
      </div>
      {promoError && <p style={{ ...mono(9), color: "var(--accent-soft)" }} className="-mt-2 mb-3">{promoError}</p>}

      <div className="flex justify-between text-sm mb-1.5">
        <span style={{ color: "var(--ink-soft)" }}>Zwischensumme</span><span style={mono(12, "0.02em")}>{fmt(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="flex justify-between text-sm mb-1.5">
          <span style={{ color: "var(--accent-soft)" }}>Rabatt ({promo})</span>
          <span style={{ ...mono(12, "0.02em"), color: "var(--accent-soft)" }}>−{fmt(discount)}</span>
        </div>
      )}
      <div className="flex justify-between text-sm mb-4">
        <span style={{ color: "var(--ink-soft)" }}>Versand</span><span style={mono(12, "0.02em")}>an der Kasse</span>
      </div>
      <button onClick={onCheckout} className="w-full py-4 flex items-center justify-center gap-2" style={{ background: "var(--ink)", color: "var(--bg)", ...mono(12) }}>
        Zur Kasse <ArrowRight size={15} />
      </button>
    </div>
  );
}

/* ------------------------------- checkout --------------------------------- */

function StepDot({ n, label, active, done }) {
  return (
    <div className="flex items-center gap-2">
      <div style={{
        width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
        border: `1px solid ${active || done ? "var(--ink)" : "var(--line-strong)"}`,
        background: done ? "var(--ink)" : "transparent", color: done ? "var(--bg)" : "var(--ink)", flexShrink: 0,
      }}>{done ? <Check size={12} /> : <span style={mono(9, "0")}>{n}</span>}</div>
      <span style={{ ...mono(9), color: active ? "var(--ink)" : "var(--ink-faint)" }} className="hidden sm:inline">{label}</span>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <div>
      <label style={{ ...mono(9), color: "var(--ink-soft)", display: "block", marginBottom: 6 }}>{label}</label>
      <input {...props} style={{ width: "100%", padding: "11px 13px", background: "var(--panel)", border: "1px solid var(--line-strong)", color: "var(--ink)", fontSize: 14, fontFamily: "'Inter',sans-serif" }} />
    </div>
  );
}

function Checkout({ step, setStep, shipping, setShipping, shipMethod, setShipMethod, payment, setPayment, afterDiscount, shippingCost, total, onPlace, orderNumber, items, onReset }) {
  const steps = ["Adresse", "Versand", "Zahlung", "Fertig"];
  return (
    <>
      <div className="px-6 sm:px-8 pt-5 pb-4 flex items-center justify-between gap-2" style={{ borderBottom: "1px solid var(--line)" }}>
        {steps.map((s, i) => <StepDot key={s} n={i + 1} label={s} active={step === i + 1} done={step > i + 1} />)}
      </div>

      <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
        {step === 1 && (
          <div className="flex flex-col gap-4">
            <p style={disp(26)}>Lieferadresse</p>
            <Field label="E-Mail" type="email" value={shipping.email} onChange={(e) => setShipping({ ...shipping, email: e.target.value })} placeholder="du@beispiel.de" />
            <Field label="Name" value={shipping.name} onChange={(e) => setShipping({ ...shipping, name: e.target.value })} placeholder="Vor- und Nachname" />
            <Field label="Adresse" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} placeholder="Straße und Hausnummer" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="PLZ" value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} placeholder="10115" />
              <Field label="Stadt" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} placeholder="Berlin" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-3">
            <p style={disp(26)} className="mb-1">Versandart</p>
            {[
              { id: "standard", label: "Standard", time: "3–5 Werktage", price: afterDiscount >= FREE_SHIPPING ? 0 : 4.9 },
              { id: "express", label: "Express", time: "1–2 Werktage", price: 9.9 },
            ].map((m) => (
              <button key={m.id} onClick={() => setShipMethod(m.id)} className="flex items-center justify-between px-4 py-4 text-left"
                style={{ border: `1px solid ${shipMethod === m.id ? "var(--ink)" : "var(--line-strong)"}` }}>
                <div><p style={disp(18, 600)}>{m.label}</p><p style={{ ...mono(9), color: "var(--ink-soft)" }} className="mt-0.5">{m.time}</p></div>
                <p style={mono(12, "0.02em")}>{m.price === 0 ? "Gratis" : fmt(m.price)}</p>
              </button>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-4">
            <p style={disp(26)}>Zahlung</p>
            <div className="px-4 py-3" style={{ background: "var(--panel)", border: "1px solid var(--line)", ...mono(9, "0.02em"), color: "var(--ink-soft)", lineHeight: 1.6 }}>
              Demo-Kasse — keine echte Zahlung. Bitte keine echten Kartendaten eingeben.
            </div>
            <Field label="Name auf der Karte" value={payment.name} onChange={(e) => setPayment({ ...payment, name: e.target.value })} placeholder="Vor- und Nachname" />
            <Field label="Kartennummer" value={payment.number} onChange={(e) => setPayment({ ...payment, number: e.target.value })} placeholder="•••• •••• •••• ••••" maxLength={19} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Ablauf" value={payment.exp} onChange={(e) => setPayment({ ...payment, exp: e.target.value })} placeholder="MM/JJ" maxLength={5} />
              <Field label="CVC" value={payment.cvc} onChange={(e) => setPayment({ ...payment, cvc: e.target.value })} placeholder="•••" maxLength={4} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col items-center text-center py-8">
            <div style={{ width: 48, height: 48, borderRadius: "50%", border: "1px solid var(--accent-soft)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent-soft)" }}>
              <Check size={22} />
            </div>
            <p className="mt-5" style={disp(30, 600)}>Bestellung bestätigt</p>
            <p className="mt-2" style={{ ...mono(11), color: "var(--accent-soft)" }}>{orderNumber}</p>
            <p className="mt-4 text-sm max-w-xs" style={{ color: "var(--ink-soft)", lineHeight: 1.6 }}>
              Bestätigung an {shipping.email || "deine E-Mail"}. Lieferung in {shipMethod === "express" ? "1–2" : "3–5"} Werktagen.
            </p>
            <div className="mt-8 w-full text-left" style={{ borderTop: "1px solid var(--line)", paddingTop: "1.25rem" }}>
              {items.map((it) => (
                <div key={it.key} className="flex justify-between text-sm py-1" style={{ color: "var(--ink-soft)" }}>
                  <span>{it.product.name} · {it.color.name} · {it.size} × {it.qty}</span>
                  <span style={mono(11, "0.02em")}>{fmt(it.product.price * it.qty)}</span>
                </div>
              ))}
              <div className="flex justify-between mt-3 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
                <span style={mono(11)}>Gesamt</span><span style={mono(13, "0.02em")}>{fmt(total)}</span>
              </div>
            </div>
            <button onClick={onReset} className="mt-8" style={{ ...mono(10), textDecoration: "underline" }}>Neue Bestellung</button>
          </div>
        )}
      </div>

      {step < 4 && (
        <div className="px-6 sm:px-8 py-6" style={{ borderTop: "1px solid var(--line)" }}>
          <div className="flex justify-between text-sm mb-1.5"><span style={{ color: "var(--ink-soft)" }}>Versand</span><span style={mono(12, "0.02em")}>{step >= 2 ? (shippingCost === 0 ? "Gratis" : fmt(shippingCost)) : "—"}</span></div>
          <div className="flex justify-between mb-4"><span style={mono(11)}>Gesamt</span><span style={mono(13, "0.02em")}>{fmt(total)}</span></div>
          <div className="flex gap-3">
            {step > 1 && <button onClick={() => setStep(step - 1)} className="flex items-center justify-center gap-1 px-5 py-4" style={{ border: "1px solid var(--line-strong)", ...mono(10) }}><ChevronLeft size={14} /> Zurück</button>}
            <button onClick={() => (step === 3 ? onPlace() : setStep(step + 1))} className="flex-1 flex items-center justify-center gap-1.5 py-4" style={{ background: "var(--ink)", color: "var(--bg)", ...mono(11) }}>
              {step === 3 ? "Jetzt kaufen" : "Weiter"} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------ search overlay ---------------------------- */

function SearchOverlay({ onClose, onOpen, ...rest }) {
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEsc(true, onClose);
  useEffect(() => { ref.current?.focus(); }, []);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return PRODUCTS.filter((p) => (p.name + " " + p.category + " " + p.desc).toLowerCase().includes(t));
  }, [q]);

  return (
    <div className="overlay-fade fixed inset-0 z-50" style={{ background: "rgba(5,5,7,0.8)", backdropFilter: "blur(3px)" }} onClick={onClose}>
      <div className="drawer-top" style={{ background: "var(--bg-2)", borderBottom: "1px solid var(--line)" }} onClick={(e) => e.stopPropagation()}>
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-6">
          <div className="flex items-center gap-4" style={{ borderBottom: "1px solid var(--line-strong)", paddingBottom: 14 }}>
            <Search size={22} style={{ color: "var(--ink-soft)" }} />
            <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Wonach suchst du?"
              style={{ ...disp(28, 500), flex: 1, background: "transparent", border: "none", color: "var(--ink)" }} />
            <button onClick={onClose} aria-label="Schließen"><X size={22} /></button>
          </div>
          <div className="mt-6 max-h-[60vh] overflow-y-auto">
            {q.trim() === "" ? (
              <p style={{ ...mono(10), color: "var(--ink-faint)" }}>Tipp: Hoodie, Mantel, Cargo …</p>
            ) : results.length === 0 ? (
              <p style={{ ...mono(10), color: "var(--ink-faint)" }}>Keine Treffer für „{q}“.</p>
            ) : (
              <div className="pb-4"><ProductGrid products={results} onOpen={(p) => { onClose(); onOpen(p); }} {...rest} /></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- toasts --------------------------------- */

function Toasts({ toasts }) {
  return (
    <div className="fixed z-[60] bottom-5 right-5 flex flex-col gap-2.5 items-end">
      {toasts.map((t) => (
        <div key={t.id} className="toast-in flex items-center gap-2.5 px-4 py-3" style={{ background: "var(--panel-2)", border: "1px solid var(--line-strong)", maxWidth: 320 }}>
          <Check size={15} style={{ color: "var(--accent-soft)" }} />
          <span style={{ ...mono(9, "0.04em"), color: "var(--ink)" }}>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------- app ----------------------------------- */

export default function OceansShop() {
  const [category, setCategory] = useState("Alle");
  const [sort, setSort] = useState("featured");
  const [quickView, setQuickView] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(() => new Set());
  const [panel, setPanel] = useState(null); // null | cart | checkout | wishlist | search
  const [step, setStep] = useState(1);
  const [shipping, setShipping] = useState({ email: "", name: "", address: "", zip: "", city: "" });
  const [shipMethod, setShipMethod] = useState("standard");
  const [payment, setPayment] = useState({ name: "", number: "", exp: "", cvc: "" });
  const [orderNumber, setOrderNumber] = useState(null);
  const [promo, setPromo] = useState(null);
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  // lock body scroll when any overlay is open
  useEffect(() => {
    const open = panel || quickView;
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [panel, quickView]);

  const filtered = useMemo(() => {
    let list = category === "Alle" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, sort]);

  const addToCart = (product, size, ci, qty = 1) => {
    const color = product.colors[ci];
    const key = `${product.id}|${size}|${color.name}`;
    setCart((prev) => {
      const ex = prev.find((i) => i.key === key);
      if (ex) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { key, product, size, color, qty }];
    });
    addToast(`${product.name} — ${size} hinzugefügt`);
    setQuickView(null);
    setPanel("cart");
  };
  const changeQty = (key, d) => setCart((p) => p.map((i) => (i.key === key ? { ...i, qty: Math.max(1, i.qty + d) } : i)));
  const removeItem = (key) => setCart((p) => p.filter((i) => i.key !== key));

  const toggleWish = (id) => {
    setWishlist((prev) => {
      const n = new Set(prev);
      if (n.has(id)) { n.delete(id); } else { n.add(id); addToast("Zur Wunschliste"); }
      return n;
    });
  };

  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (PROMOS[code]) { setPromo(code); setPromoError(""); addToast(`Code ${code} aktiv`); }
    else { setPromo(null); setPromoError("Ungültiger Code."); }
  };

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const discount = promo ? subtotal * PROMOS[promo] : 0;
  const afterDiscount = subtotal - discount;
  const shippingCost = cart.length === 0 ? 0 : shipMethod === "express" ? 9.9 : afterDiscount >= FREE_SHIPPING ? 0 : 4.9;
  const total = afterDiscount + (panel === "checkout" && step >= 2 ? shippingCost : 0);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const placeOrder = () => {
    setOrderNumber(`${BRAND.toUpperCase()}-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`);
    setStep(4);
  };
  const resetAll = () => {
    setCart([]); setPanel(null); setStep(1); setOrderNumber(null); setPromo(null); setPromoInput(""); setPromoError("");
    setShipping({ email: "", name: "", address: "", zip: "", city: "" });
    setPayment({ name: "", number: "", exp: "", cvc: "" });
  };

  const wishProducts = PRODUCTS.filter((p) => wishlist.has(p.id));
  const heroProduct = PRODUCTS.find((p) => p.id === "veil-mantel") || PRODUCTS[0];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* marquee */}
      <div className="py-2 overflow-hidden" style={{ background: "var(--accent)", color: "var(--ink)" }}>
        <div className="marquee-track" style={mono(9, "0.18em")}>
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="inline-flex">
              {["Gratis-Versand ab 150 €", "Versand ab Lager Berlin", "Demo-Shop — keine echten Zahlungen"].map((t, i) => (
                <span key={i} className="mx-6">{t} <span className="mx-3" style={{ opacity: 0.5 }}>✦</span></span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* nav */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-5 sm:px-10 py-4" style={{ background: "rgba(10,10,12,0.82)", backdropFilter: "blur(10px)", borderBottom: "1px solid var(--line)" }}>
        <nav className="hidden md:flex gap-7 flex-1" style={mono(10)}>
          {CATEGORIES.filter((c) => c !== "Alle").map((c) => (
            <button key={c} onClick={() => { setCategory(c); window.scrollTo({ top: document.getElementById("shop")?.offsetTop - 70 || 0, behavior: "smooth" }); }}
              style={{ color: category === c ? "var(--ink)" : "var(--ink-soft)" }} className="hover:!text-[var(--ink)] transition-colors">{c}</button>
          ))}
        </nav>
        <button onClick={() => { setCategory("Alle"); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ ...disp(30, 600), letterSpacing: "0.02em" }} className="flex-1 md:text-center text-left">{BRAND}</button>
        <div className="flex items-center gap-5 flex-1 justify-end">
          <button onClick={() => setPanel("search")} aria-label="Suche"><Search size={19} /></button>
          <button onClick={() => setPanel("wishlist")} aria-label="Wunschliste" className="relative">
            <Heart size={19} fill={wishlist.size ? "var(--accent)" : "none"} style={{ color: wishlist.size ? "var(--accent-soft)" : "var(--ink)" }} />
            {wishlist.size > 0 && <span className="absolute -top-2 -right-2 flex items-center justify-center" style={{ width: 15, height: 15, borderRadius: "50%", background: "var(--ink)", color: "var(--bg)", fontSize: 8, fontFamily: "'Space Mono',monospace" }}>{wishlist.size}</span>}
          </button>
          <button onClick={() => setPanel("cart")} aria-label="Warenkorb" className="relative">
            <ShoppingBag size={19} />
            {cartCount > 0 && <span className="absolute -top-2 -right-2 flex items-center justify-center" style={{ width: 15, height: 15, borderRadius: "50%", background: "var(--accent)", color: "var(--ink)", fontSize: 8, fontFamily: "'Space Mono',monospace" }}>{cartCount}</span>}
          </button>
        </div>
      </header>

      {/* hero */}
      <section className="px-5 sm:px-10 pt-20 pb-16 grid lg:grid-cols-2 gap-10 items-center max-w-7xl mx-auto">
        <div className="rise">
          <p style={{ ...mono(10), color: "var(--ink-soft)" }} className="mb-5 line-mask"><span className="line-rise" style={{ animationDelay: "60ms" }}>Kollektion 01 — Nachtschicht</span></p>
          <h1 style={{ ...disp(76, 600), fontSize: "clamp(42px, 9vw, 78px)" }}>
            <span className="line-mask"><span className="line-rise" style={{ animationDelay: "140ms" }}>Getragen</span></span>
            <span className="line-mask"><span className="line-rise" style={{ animationDelay: "260ms" }}><span style={{ fontStyle: "italic", color: "var(--ink-soft)" }}>nach</span> Einbruch</span></span>
            <span className="line-mask"><span className="line-rise" style={{ animationDelay: "380ms" }}>der Dunkelheit.</span></span>
          </h1>
          <p className="mt-7 max-w-sm text-sm" style={{ color: "var(--ink-soft)", lineHeight: 1.7 }}>
            Schwere Stoffe, gedeckte Töne, klare Schnitte — für alle, die es lieber leise und dunkel mögen.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <a href="#shop" style={{ ...mono(11), background: "var(--ink)", padding: "14px 26px" }} className="inline-flex items-center lift cta-fill"><span className="inline-flex items-center gap-2">Kollektion ansehen <ArrowRight size={15} /></span></a>
            <button onClick={() => setPanel("search")} style={{ ...mono(11), color: "var(--ink-soft)" }} className="inline-flex items-center gap-2 lift"><Search size={14} /> Suchen</button>
          </div>
        </div>
        <div className="rise flex items-center justify-center" style={{ animationDelay: "80ms" }}>
          <div style={{ width: "80%", maxWidth: 420, aspectRatio: "4/5", background: "var(--panel)", border: "1px solid var(--line)" }}>
            <Garment product={heroProduct} />
          </div>
        </div>
      </section>

      {/* shop toolbar */}
      <div id="shop" className="px-5 sm:px-10 max-w-7xl mx-auto pt-6 pb-5 flex items-center justify-between gap-4 flex-wrap" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="flex items-center gap-2 flex-wrap">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCategory(c)}
              style={{ ...mono(10, "0.06em"), padding: "8px 14px", border: `1px solid ${category === c ? "var(--ink)" : "var(--line)"}`, background: category === c ? "var(--ink)" : "transparent", color: category === c ? "var(--bg)" : "var(--ink-soft)" }}>{c}</button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span style={{ ...mono(9), color: "var(--ink-faint)" }} className="hidden sm:flex items-center gap-1.5"><SlidersHorizontal size={12} />{filtered.length} Teile</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ ...mono(9, "0.04em"), background: "var(--panel)", border: "1px solid var(--line-strong)", color: "var(--ink)", padding: "8px 10px" }}>
            <option value="featured">Empfohlen</option>
            <option value="price-asc">Preis ↑</option>
            <option value="price-desc">Preis ↓</option>
          </select>
        </div>
      </div>

      {/* grid */}
      <section className="px-5 sm:px-10 max-w-7xl mx-auto pb-20">
        <div style={{ border: "1px solid var(--line)" }}>
          <ProductGrid products={filtered} onOpen={setQuickView} wishlist={wishlist} onWish={toggleWish} onQuickAdd={addToCart} />
        </div>
      </section>

      {/* editorial band */}
      <section className="px-5 sm:px-10 py-20" style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div className="max-w-3xl mx-auto text-center">
          <p style={{ ...mono(10), color: "var(--accent-soft)" }} className="mb-5">Über veil</p>
          <p style={disp(40, 500, false)} className="leading-tight">
            Kleidung, die man jahrelang trägt. Schwere Stoffe, gedeckte Töne, klare Linie.
          </p>
        </div>
      </section>

      {/* newsletter / footer */}
      <footer className="px-5 sm:px-10 py-16 max-w-7xl mx-auto grid md:grid-cols-3 gap-10">
        <div className="md:col-span-1">
          <p style={disp(30, 600)}>{BRAND}</p>
          <p className="mt-2 text-sm" style={{ color: "var(--ink-soft)" }}>Berlin — nach Einbruch der Dunkelheit.</p>
        </div>
        <div>
          <p style={{ ...mono(10), color: "var(--ink-faint)" }} className="mb-3">Newsletter</p>
          <form onClick={(e) => e.preventDefault()} onSubmit={(e) => e.preventDefault()} className="flex gap-2">
            <input placeholder="E-Mail" style={{ flex: 1, background: "var(--panel)", border: "1px solid var(--line-strong)", color: "var(--ink)", padding: "11px 13px", fontSize: 13 }} />
            <button onClick={() => addToast("Danke — du bist auf der Liste.")} style={{ ...mono(10), padding: "0 16px", background: "var(--ink)", color: "var(--bg)" }}>OK</button>
          </form>
          <p className="mt-3 text-xs" style={{ color: "var(--ink-faint)" }}>Sandbox — es wird nichts wirklich verschickt.</p>
        </div>
        <div>
          <p style={{ ...mono(10), color: "var(--ink-faint)" }} className="mb-3">Service</p>
          <ul className="text-sm flex flex-col gap-1.5" style={{ color: "var(--ink-soft)" }}>
            <li>Versand & Rückgabe</li><li>Pflegehinweise</li><li>Größenberatung</li><li>Kontakt</li>
          </ul>
        </div>
      </footer>
      <div className="px-5 sm:px-10 py-5 max-w-7xl mx-auto flex items-center justify-between" style={{ borderTop: "1px solid var(--line)" }}>
        <p style={{ ...mono(8), color: "var(--ink-faint)" }}>© {new Date().getFullYear()} {BRAND} — Demo</p>
        <p style={{ ...mono(8), color: "var(--ink-faint)" }}>Codes: GOTH10 · NIGHT15</p>
      </div>

      {/* overlays */}
      {quickView && (
        <QuickView product={quickView} onClose={() => setQuickView(null)} onAdd={addToCart}
          wished={wishlist.has(quickView.id)} onWish={toggleWish} />
      )}

      {panel === "search" && (
        <SearchOverlay onClose={() => setPanel(null)} onOpen={setQuickView} wishlist={wishlist} onWish={toggleWish} onQuickAdd={addToCart} />
      )}

      {panel === "wishlist" && (
        <Drawer title={`Wunschliste (${wishlist.size})`} onClose={() => setPanel(null)}>
          {wishProducts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
              <Heart size={26} style={{ color: "var(--ink-faint)" }} />
              <p style={disp(26)} className="mt-4">Noch nichts gemerkt.</p>
              <button onClick={() => setPanel(null)} className="mt-5" style={{ ...mono(10), textDecoration: "underline" }}>Weiter stöbern</button>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 flex flex-col gap-5">
              {wishProducts.map((p) => (
                <div key={p.id} className="flex gap-4 pb-5" style={{ borderBottom: "1px solid var(--line)" }}>
                  <button onClick={() => { setPanel(null); setQuickView(p); }} style={{ width: 64, height: 80, background: "var(--panel)", flexShrink: 0 }}>
                    <Garment product={p} />
                  </button>
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div><p style={disp(18, 600)}>{p.name}</p><p style={{ ...mono(9), color: "var(--ink-soft)" }} className="mt-0.5">{fmt(p.price)}</p></div>
                      <button onClick={() => toggleWish(p.id)} aria-label="Entfernen" style={{ color: "var(--ink-soft)" }}><X size={15} /></button>
                    </div>
                    <button onClick={() => { setPanel(null); setQuickView(p); }} style={{ ...mono(9), textDecoration: "underline", alignSelf: "flex-start" }}>Ansehen</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Drawer>
      )}

      {panel === "cart" && (
        <Drawer title={`Warenkorb (${cartCount})`} onClose={() => setPanel(null)}
          footer={cart.length > 0 && (
            <CartFooter subtotal={subtotal} discount={discount} afterDiscount={afterDiscount}
              promo={promo} promoInput={promoInput} setPromoInput={setPromoInput} applyPromo={applyPromo} promoError={promoError}
              onCheckout={() => { setPanel("checkout"); setStep(1); }} />
          )}>
          <CartBody items={cart} onQty={changeQty} onRemove={removeItem} onClose={() => setPanel(null)} />
        </Drawer>
      )}

      {panel === "checkout" && (
        <Drawer title="Kasse" onClose={() => setPanel(null)}>
          <Checkout step={step} setStep={setStep} shipping={shipping} setShipping={setShipping}
            shipMethod={shipMethod} setShipMethod={setShipMethod} payment={payment} setPayment={setPayment}
            afterDiscount={afterDiscount} shippingCost={shippingCost} total={afterDiscount + (step >= 2 ? shippingCost : 0)}
            onPlace={placeOrder} orderNumber={orderNumber} items={cart} onReset={resetAll} />
        </Drawer>
      )}

      <Toasts toasts={toasts} />
    </div>
  );
}
