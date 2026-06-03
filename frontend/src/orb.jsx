// ── Astra — the ClinicalMatch AI agent ──────────────────────────────────────────
// A living aurora orb. Friendly (soft blinking face, gentle bob, happy bloom) and
// high-tech (swirling core, orbiting particles). State-driven, size-agnostic.
// Colors are read from CSS vars --a1/--a2/--a3 so the Tweaks panel can recolor it.

(function () {
  if (document.getElementById("iris-orb-styles")) return;
  const css = `
  .iris {
    position: relative;
    display: inline-grid;
    place-items: center;
    width: var(--s);
    height: var(--s);
    --bob: 5s;
    --swirl: 13s;
    --orbit: 18s;
    isolation: isolate;
  }
  .iris-bob { animation: iris-bob var(--bob) ease-in-out infinite; }
  @keyframes iris-bob { 0%,100%{ transform: translateY(calc(var(--s) * -0.015)); } 50%{ transform: translateY(calc(var(--s) * 0.025)); } }

  /* outer aura glow */
  .iris-aura {
    position: absolute; inset: -28%;
    border-radius: 50%;
    background: radial-gradient(circle at 50% 50%,
      color-mix(in oklch, var(--a2) 60%, transparent) 0%,
      color-mix(in oklch, var(--a3) 28%, transparent) 38%,
      transparent 68%);
    filter: blur(calc(var(--s) * 0.06));
    animation: iris-breathe 5.5s ease-in-out infinite;
    z-index: -1;
  }
  @keyframes iris-breathe { 0%,100%{ transform: scale(0.92); opacity: 0.7; } 50%{ transform: scale(1.06); opacity: 1; } }

  /* the sphere */
  .iris-core {
    position: relative;
    width: 78%; height: 78%;
    border-radius: 50%;
    background:
      radial-gradient(circle at 34% 28%,
        rgba(255,255,255,0.95) 0%,
        rgba(255,255,255,0.35) 9%,
        transparent 26%),
      radial-gradient(circle at 50% 50%,
        color-mix(in oklch, var(--a1) 70%, #0a0d0f) 0%,
        color-mix(in oklch, var(--a2) 55%, #0a0d0f) 46%,
        #0a0f12 96%);
    box-shadow:
      inset 0 calc(var(--s) * -0.04) calc(var(--s) * 0.08) rgba(0,0,0,0.55),
      inset 0 calc(var(--s) * 0.02) calc(var(--s) * 0.05) color-mix(in oklch, var(--a2) 50%, transparent),
      0 calc(var(--s) * 0.04) calc(var(--s) * 0.12) rgba(0,0,0,0.4);
    overflow: hidden;
  }
  /* swirling aurora inside the sphere */
  .iris-swirl {
    position: absolute; inset: -20%;
    background: conic-gradient(from 0deg,
      color-mix(in oklch, var(--a1) 85%, transparent),
      color-mix(in oklch, var(--a2) 85%, transparent),
      color-mix(in oklch, var(--a3) 85%, transparent),
      color-mix(in oklch, var(--a2) 85%, transparent),
      color-mix(in oklch, var(--a1) 85%, transparent));
    filter: blur(calc(var(--s) * 0.03));
    opacity: 0.62;
    mix-blend-mode: screen;
    animation: iris-spin var(--swirl) linear infinite;
  }
  .iris-swirl.b { animation-direction: reverse; animation-duration: calc(var(--swirl) * 1.6); opacity: 0.4; }
  @keyframes iris-spin { to { transform: rotate(360deg); } }

  /* glossy top highlight */
  .iris-gloss {
    position: absolute; top: 8%; left: 14%;
    width: 46%; height: 34%;
    border-radius: 50%;
    background: radial-gradient(circle at 40% 35%, rgba(255,255,255,0.7), transparent 70%);
    filter: blur(calc(var(--s) * 0.01));
    pointer-events: none;
  }

  /* face */
  .iris-face {
    position: absolute; inset: 0;
    display: grid; place-items: center;
    z-index: 3;
  }
  .iris-eyes { display: flex; gap: calc(var(--s) * 0.12); margin-top: calc(var(--s) * -0.02); }
  .iris-eye {
    width: calc(var(--s) * 0.052); height: calc(var(--s) * 0.13);
    border-radius: 999px;
    background: rgba(255,255,255,0.92);
    box-shadow: 0 0 calc(var(--s)*0.03) rgba(255,255,255,0.6);
    transform-origin: center;
    animation: iris-blink 5.2s infinite;
  }
  @keyframes iris-blink {
    0%, 92%, 100% { transform: scaleY(1); }
    95%, 97% { transform: scaleY(0.12); }
  }
  /* happy: eyes arc upward */
  .iris.is-happy .iris-eye {
    height: calc(var(--s) * 0.07);
    border-radius: 999px 999px 0 0;
    transform: translateY(calc(var(--s)*0.01));
    animation: none;
  }

  /* thinking: spin faster + brighter aura */
  .iris.is-thinking { --swirl: 4.2s; --orbit: 7s; --bob: 3.2s; }
  .iris.is-thinking .iris-aura { animation-duration: 2.6s; }
  .iris.is-thinking .iris-swirl { opacity: 0.85; }

  /* speaking: gentle scale pulse on the core */
  .iris.is-speaking .iris-core { animation: iris-talk 1.6s ease-in-out infinite; }
  @keyframes iris-talk { 0%,100%{ transform: scale(1);} 50%{ transform: scale(1.035);} }

  /* orbiting particles */
  .iris-orbit { position: absolute; inset: 0; transform-style: preserve-3d; }
  .iris-ring {
    position: absolute; inset: 4%;
    border-radius: 50%;
    animation: iris-spin var(--orbit) linear infinite;
  }
  .iris-ring.r1 { transform: rotateX(72deg); }
  .iris-ring.r2 { transform: rotateX(72deg) rotateZ(60deg); animation-duration: calc(var(--orbit) * 1.5); }
  .iris-ring.r3 { transform: rotateX(72deg) rotateZ(-60deg); animation-duration: calc(var(--orbit) * 0.8); animation-direction: reverse; }
  .iris-dot {
    position: absolute; top: 50%; left: -2%;
    width: calc(var(--s) * 0.055); height: calc(var(--s) * 0.055);
    margin-top: calc(var(--s) * -0.0275);
    border-radius: 50%;
    background: var(--a2);
    box-shadow: 0 0 calc(var(--s)*0.06) var(--a2), 0 0 calc(var(--s)*0.02) #fff;
  }
  .iris-ring.r2 .iris-dot { background: var(--a3); box-shadow: 0 0 calc(var(--s)*0.06) var(--a3), 0 0 calc(var(--s)*0.02) #fff; }
  .iris-ring.r3 .iris-dot { background: var(--a1); box-shadow: 0 0 calc(var(--s)*0.06) var(--a1), 0 0 calc(var(--s)*0.02) #fff; width: calc(var(--s)*0.04); height: calc(var(--s)*0.04); margin-top: calc(var(--s)*-0.02); }

  /* faint orbital plane lines */
  .iris-plane { position:absolute; inset:4%; border-radius:50%; border:1px solid color-mix(in oklch, var(--a2) 22%, transparent); }
  .iris-plane.p1 { transform: rotateX(72deg); }
  .iris-plane.p2 { transform: rotateX(72deg) rotateZ(60deg); }

  .iris.no-face .iris-face { display: none; }
  .iris.no-orbit .iris-orbit, .iris.no-orbit .iris-plane { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .iris *, .iris { animation: none !important; }
  }
  `;
  const tag = document.createElement("style");
  tag.id = "iris-orb-styles";
  tag.textContent = css;
  document.head.appendChild(tag);
})();

function AgentOrb({ size = 220, state = "idle", face = true, orbit = true, style = {}, className = "" }) {
  const cls = [
    "iris",
    state === "thinking" ? "is-thinking" : "",
    state === "speaking" ? "is-speaking" : "",
    state === "happy" ? "is-happy" : "",
    face ? "" : "no-face",
    orbit ? "" : "no-orbit",
    className,
  ].filter(Boolean).join(" ");
  return (
    <div className={cls} style={{ "--s": typeof size === "number" ? size + "px" : size, ...style }}>
      <div className="iris-aura" />
      <div className="iris-bob" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
        <div className="iris-plane p1" />
        <div className="iris-plane p2" />
        <div className="iris-core">
          <div className="iris-swirl" />
          <div className="iris-swirl b" />
          <div className="iris-gloss" />
        </div>
        {face && (
          <div className="iris-face">
            <div className="iris-eyes">
              <div className="iris-eye" />
              <div className="iris-eye" />
            </div>
          </div>
        )}
        {orbit && (
          <div className="iris-orbit">
            <div className="iris-ring r1"><div className="iris-dot" /></div>
            <div className="iris-ring r2"><div className="iris-dot" /></div>
            <div className="iris-ring r3"><div className="iris-dot" /></div>
          </div>
        )}
      </div>
    </div>
  );
}

window.AgentOrb = AgentOrb;
