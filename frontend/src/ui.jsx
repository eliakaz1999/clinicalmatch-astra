// ── Design tokens + shared UI primitives ───────────────────────────────────────

(function () {
  if (document.getElementById("cm-tokens")) return;
  const css = `
  :root {
    --bg: #090c0e;
    --bg-grad-1: #0c1416;
    --bg-grad-2: #0a0e12;
    --surface: rgba(255,255,255,0.028);
    --surface-2: rgba(255,255,255,0.045);
    --surface-solid: #11171a;
    --border: rgba(255,255,255,0.09);
    --border-soft: rgba(255,255,255,0.055);
    --text: #eaf1f2;
    --text-2: rgba(234,241,242,0.64);
    --text-3: rgba(234,241,242,0.40);
    --text-4: rgba(234,241,242,0.24);

    /* aurora accent — same L/C, varied hue */
    --a1: oklch(0.78 0.13 168);   /* emerald */
    --a2: oklch(0.78 0.13 205);   /* cyan    */
    --a3: oklch(0.78 0.13 268);   /* iris    */
    --accent: var(--a2);
    --accent-ink: #04110f;

    --good: oklch(0.80 0.14 162);
    --good-bg: color-mix(in oklch, var(--good) 14%, transparent);
    --maybe: oklch(0.83 0.12 92);
    --maybe-bg: color-mix(in oklch, var(--maybe) 14%, transparent);
    --bad: oklch(0.74 0.13 38);
    --bad-bg: color-mix(in oklch, var(--bad) 14%, transparent);

    --r-sm: 12px; --r: 18px; --r-lg: 26px; --r-xl: 34px;
    --ff-display: "Bricolage Grotesque", "Hanken Grotesk", system-ui, sans-serif;
    --ff-body: "Hanken Grotesk", system-ui, sans-serif;
    --ff-mono: "JetBrains Mono", ui-monospace, monospace;
    --maxw: 1080px;
  }
  * { box-sizing: border-box; }
  html, body, #root { height: 100%; margin: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--ff-body);
    -webkit-font-smoothing: antialiased;
    line-height: 1.6;
  }
  ::selection { background: color-mix(in oklch, var(--a2) 35%, transparent); color: #fff; }
  ::-webkit-scrollbar { width: 11px; height: 11px; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 99px; border: 3px solid transparent; background-clip: padding-box; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.18); background-clip: padding-box; }
  h1,h2,h3 { font-family: var(--ff-display); font-weight: 700; letter-spacing: -0.02em; line-height: 1.02; margin: 0; }
  input, textarea, select, button { font-family: inherit; }
  /* Resting state is VISIBLE. Entrance motion is TRANSFORM-ONLY (never touches
     opacity) so content can never be hidden by a stalled/uncomputed timeline,
     in print/PDF, screenshots, or with JS disabled. Gated on html.cm-ready. */
  .cm-fade-up, .cm-fade { opacity: 1; }
  html.cm-ready .cm-fade-up { animation: cm-fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both; }
  html.cm-ready .cm-fade { animation: cm-fade 0.5s cubic-bezier(0.22,1,0.36,1) both; }
  @keyframes cm-fade-up { from { transform: translateY(16px); } to { transform: none; } }
  @keyframes cm-fade { from { transform: translateY(7px); } to { transform: none; } }
  @media (prefers-reduced-motion: reduce) { html.cm-ready .cm-fade-up, html.cm-ready .cm-fade { animation: none !important; } }
  @media print { .cm-fade-up, .cm-fade { animation: none !important; opacity: 1 !important; transform: none !important; } }
  `;
  const tag = document.createElement("style");
  tag.id = "cm-tokens";
  tag.textContent = css;
  document.head.appendChild(tag);
})();

// ── Inline icon set (stroke, 24-grid) ──────────────────────────────────────────
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M12 8.5 13.4 11 16 12l-2.6 1L12 15.5 10.6 13 8 12l2.6-1z"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  bookmarkFill: '<path d="M6 4h12v16l-6-4-6 4z" fill="currentColor" stroke="none"/>',
  compare: '<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>',
  download: '<path d="M12 3v12M7 11l5 4 5-4M5 21h14"/>',
  message: '<path d="M4 5h16v11H9l-4 3v-3H4z"/>',
  arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowL: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  check: '<path d="M5 12.5 10 17.5 19.5 6.5"/>',
  alert: '<path d="M12 4 22 19H2zM12 10v4M12 17h.01"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  hospital: '<path d="M4 21V8l8-4 8 4v13M9 21v-5h6v5M12 8v4M10 10h4"/>',
  shield: '<path d="M12 3 5 6v5c0 4.4 3 8.5 7 10 4-1.5 7-5.6 7-10V6z"/>',
  send: '<path d="M4 12 20 4l-6 16-2.5-6.5z"/>',
  pulse: '<path d="M3 12h4l2.5-7 5 14L17 12h4"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
  dna: '<path d="M7 4c0 6 10 8 10 16M17 4c0 6-10 8-10 16M8 7h8M8 17h8"/>',
};

function Icon({ name, size = 18, style = {}, sw = 1.7 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0, ...style }}
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] || "" }} />
  );
}

// ── Background aurora ───────────────────────────────────────────────────────────
function BackgroundAurora({ intensity = 1 }) {
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 80% at 50% -10%, var(--bg-grad-1), var(--bg-grad-2) 55%, var(--bg) 100%)" }} />
      <div style={{ position: "absolute", top: "-18%", left: "-10%", width: "60vw", height: "60vw", borderRadius: "50%", background: "radial-gradient(circle, color-mix(in oklch, var(--a1) 22%, transparent), transparent 62%)", filter: "blur(80px)", opacity: 0.55 * intensity, animation: "cm-drift1 22s ease-in-out infinite" }} />
      <div style={{ position: "absolute", bottom: "-22%", right: "-8%", width: "55vw", height: "55vw", borderRadius: "50%", background: "radial-gradient(circle, color-mix(in oklch, var(--a3) 20%, transparent), transparent 62%)", filter: "blur(90px)", opacity: 0.5 * intensity, animation: "cm-drift2 26s ease-in-out infinite" }} />
      <style>{`
        @keyframes cm-drift1 { 0%,100%{ transform: translate(0,0) scale(1);} 50%{ transform: translate(6%,4%) scale(1.1);} }
        @keyframes cm-drift2 { 0%,100%{ transform: translate(0,0) scale(1);} 50%{ transform: translate(-5%,-3%) scale(1.08);} }
        @media (prefers-reduced-motion: reduce){ [style*="cm-drift"]{ animation: none !important; } }
      `}</style>
      {/* grain */}
      <div style={{ position: "absolute", inset: 0, opacity: 0.025, backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")" }} />
    </div>
  );
}

// ── Buttons ─────────────────────────────────────────────────────────────────────
function Btn({ children, onClick, variant = "primary", size = "md", icon, iconRight, style = {}, disabled, full, type }) {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9,
    fontFamily: "var(--ff-display)", fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
    border: "1px solid transparent", borderRadius: 999, transition: "all .18s ease",
    letterSpacing: "-0.01em", whiteSpace: "nowrap", width: full ? "100%" : "auto",
    opacity: disabled ? 0.4 : 1,
    padding: size === "lg" ? "15px 30px" : size === "sm" ? "8px 16px" : "12px 22px",
    fontSize: size === "lg" ? 17 : size === "sm" ? 13 : 15,
  };
  const variants = {
    primary: { background: "linear-gradient(120deg, var(--a1), var(--a2))", color: "var(--accent-ink)", boxShadow: "0 6px 24px -8px color-mix(in oklch, var(--a2) 70%, transparent)" },
    ghost: { background: "var(--surface)", color: "var(--text)", borderColor: "var(--border)" },
    quiet: { background: "transparent", color: "var(--text-2)" },
    accentSoft: { background: "color-mix(in oklch, var(--a2) 13%, transparent)", color: "var(--a2)", borderColor: "color-mix(in oklch, var(--a2) 28%, transparent)" },
  };
  const [h, setH] = React.useState(false);
  const hov = !disabled && h ? (variant === "primary" ? { transform: "translateY(-1px)", filter: "brightness(1.06)" } : variant === "ghost" ? { borderColor: "var(--text-3)", background: "var(--surface-2)" } : { color: "var(--text)" }) : {};
  return (
    <button type={type || "button"} onClick={disabled ? undefined : onClick} disabled={disabled}
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{ ...base, ...variants[variant], ...hov, ...style }}>
      {icon && <Icon name={icon} size={size === "lg" ? 19 : 17} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === "lg" ? 19 : 17} />}
    </button>
  );
}

// ── Glass card ───────────────────────────────────────────────────────────────────
function Glass({ children, style = {}, pad = 24, hover = false, onClick }) {
  const [h, setH] = React.useState(false);
  return (
    <div onClick={onClick}
      onMouseEnter={() => hover && setH(true)} onMouseLeave={() => hover && setH(false)}
      style={{
        background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)",
        padding: pad, backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
        transition: "border-color .2s, transform .2s, background .2s",
        ...(h ? { borderColor: "var(--border)", background: "var(--surface-2)", transform: "translateY(-2px)" } : {}),
        ...style,
      }}>{children}</div>
  );
}

// ── Eyebrow label ────────────────────────────────────────────────────────────────
function Eyebrow({ children, style = {} }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 11.5, fontWeight: 600,
      letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-3)", fontFamily: "var(--ff-mono)", ...style }}>
      <span style={{ width: 6, height: 6, borderRadius: 99, background: "var(--a2)", boxShadow: "0 0 10px var(--a2)" }} />
      {children}
    </div>
  );
}

// ── Verdict config + badge ─────────────────────────────────────────────────────────
const VERDICT = {
  "Likely Eligible":   { c: "var(--good)",  bg: "var(--good-bg)",  icon: "check", short: "Likely" },
  "Possibly Eligible": { c: "var(--maybe)", bg: "var(--maybe-bg)", icon: "alert", short: "Possibly" },
  "Unlikely Eligible": { c: "var(--bad)",   bg: "var(--bad-bg)",   icon: "x",     short: "Unlikely" },
};
function VerdictBadge({ verdict, size = "md" }) {
  const v = VERDICT[verdict] || VERDICT["Possibly Eligible"];
  const sm = size === "sm";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: v.c,
      background: v.bg, border: `1px solid color-mix(in oklch, ${v.c} 30%, transparent)`,
      borderRadius: 999, padding: sm ? "3px 10px" : "5px 13px", fontSize: sm ? 12 : 13,
      fontWeight: 600, fontFamily: "var(--ff-display)", whiteSpace: "nowrap" }}>
      <Icon name={v.icon} size={sm ? 12 : 14} sw={2.2} /> {verdict}
    </span>
  );
}

// ── Confidence meter ───────────────────────────────────────────────────────────────
function Confidence({ value, verdict, animate = true }) {
  const v = VERDICT[verdict] || VERDICT["Possibly Eligible"];
  const [w, setW] = React.useState(animate ? 0 : value);
  React.useEffect(() => { const t = setTimeout(() => setW(value), 120); return () => clearTimeout(t); }, [value]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 99, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: w + "%", borderRadius: 99, background: `linear-gradient(90deg, color-mix(in oklch, ${v.c} 60%, var(--a2)), ${v.c})`, transition: "width 1.1s cubic-bezier(0.22,1,0.36,1)" }} />
      </div>
      <span style={{ fontFamily: "var(--ff-mono)", fontSize: 12.5, color: v.c, fontWeight: 600, minWidth: 38, textAlign: "right" }}>{value}%</span>
    </div>
  );
}

window.CM = { Icon, BackgroundAurora, Btn, Glass, Eyebrow, VerdictBadge, Confidence, VERDICT };
Object.assign(window, { Icon, BackgroundAurora, Btn, Glass, Eyebrow, VerdictBadge, Confidence, VERDICT });
