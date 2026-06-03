// ── Nav + Hero + Landing sections ─────────────────────────────────────────────

function useViewport() {
  const [w, setW] = React.useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  React.useEffect(() => { const h = () => setW(window.innerWidth); window.addEventListener("resize", h); return () => window.removeEventListener("resize", h); }, []);
  return { w, mobile: w < 760, narrow: w < 1024 };
}

function Nav({ go, page }) {
  const { mobile } = useViewport();
  const link = (id, label) => (
    <button onClick={() => go(id)} style={{
      background: "none", border: "none", cursor: "pointer", padding: "8px 4px",
      fontFamily: "var(--ff-body)", fontSize: 14.5, fontWeight: 500,
      color: page === id ? "var(--text)" : "var(--text-3)", transition: "color .2s",
      borderBottom: page === id ? "1.5px solid var(--a2)" : "1.5px solid transparent",
    }}
      onMouseEnter={(e) => { if (page !== id) e.currentTarget.style.color = "var(--text-2)"; }}
      onMouseLeave={(e) => { if (page !== id) e.currentTarget.style.color = "var(--text-3)"; }}>
      {label}
    </button>
  );
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 90, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)",
      background: "color-mix(in oklch, var(--bg) 72%, transparent)", borderBottom: "1px solid var(--border-soft)" }}>
      <div style={{ maxWidth: "var(--maxw)", margin: "0 auto", height: 66, padding: "0 22px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button onClick={() => go("home")} style={{ display: "flex", alignItems: "center", gap: 11, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <AgentOrb size={30} orbit={false} face={false} state="idle" />
          <span style={{ fontFamily: "var(--ff-display)", fontWeight: 700, fontSize: 19, letterSpacing: "-0.02em", color: "var(--text)" }}>
            Clinical<span style={{ color: "var(--a2)" }}>Match</span>
          </span>
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: mobile ? 6 : 22 }}>
          {!mobile && <>{link("home", "Home")}{link("about", "How it works")}</>}
          <Btn size="sm" onClick={() => go("intake")} iconRight="arrowR">Find trials</Btn>
        </div>
      </div>
    </header>
  );
}

// ── FAQ ────────────────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    q: "Is this medical advice?",
    a: "No. Astra gives you general information to help you have a better conversation with your clinician. She is not a doctor and does not make medical decisions. Always speak to your GP or specialist before joining any clinical trial.",
  },
  {
    q: "Where does Astra look for trials?",
    a: "She searches the ISRCTN registry, which is the UK's only WHO-recognised primary clinical trial database. It contains over 14,000 registered studies across every condition and stage.",
  },
  {
    q: "Do I need to know exact medical terms?",
    a: "Not at all. Plain words are fine. You can type something like \"type 2 diabetes\" or \"problems with my memory\" and Astra will work out what to search for.",
  },
  {
    q: "What happens after I find a match?",
    a: "You can save trials to a shortlist, export a plain-text summary, and take it to your GP or specialist. They can confirm eligibility and help arrange a referral or screening visit.",
  },
  {
    q: "Can I ask questions about a specific trial?",
    a: "Yes. Every trial card has an Ask Astra button. You can ask things like \"Am I too old for this?\" or \"How many visits would I need?\" and she will answer from the trial information.",
  },
];

function FAQSection({ go }) {
  const { mobile } = useViewport();
  const [open, setOpen] = React.useState(null);
  const toggle = (i) => setOpen(open === i ? null : i);

  return (
    <section style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: mobile ? "60px 22px 40px" : "90px 22px 60px" }}>
      <Eyebrow style={{ justifyContent: "center", marginBottom: 16 }}>Common questions</Eyebrow>
      <h2 style={{ textAlign: "center", fontSize: mobile ? "clamp(1.8rem,7vw,2.4rem)" : "clamp(2rem,4vw,2.8rem)", marginBottom: mobile ? 32 : 48, letterSpacing: "-0.025em" }}>
        Things people ask before they start
      </h2>

      <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", flexDirection: "column", gap: 2 }}>
        {FAQ_ITEMS.map((item, i) => (
          <div key={i}
            style={{ borderBottom: "1px solid var(--border-soft)", overflow: "hidden" }}>
            <button
              onClick={() => toggle(i)}
              style={{
                width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
                gap: 16, padding: "20px 4px", background: "none", border: "none", cursor: "pointer",
                textAlign: "left",
              }}>
              <span style={{ fontSize: mobile ? 15.5 : 17, fontWeight: 600, color: "var(--text)", fontFamily: "var(--ff-display)", letterSpacing: "-0.01em" }}>
                {item.q}
              </span>
              <span style={{
                width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                background: open === i ? "color-mix(in oklch, var(--a2) 14%, transparent)" : "var(--surface-2)",
                border: `1px solid ${open === i ? "color-mix(in oklch, var(--a2) 30%, transparent)" : "var(--border)"}`,
                display: "grid", placeItems: "center",
                color: open === i ? "var(--a2)" : "var(--text-3)",
                transition: "all .18s",
                fontSize: 18, lineHeight: 1,
              }}>
                {open === i ? "−" : "+"}
              </span>
            </button>
            {open === i && (
              <p style={{
                margin: "0 4px 20px", fontSize: 15, color: "var(--text-2)",
                lineHeight: 1.65, maxWidth: 600,
              }}>
                {item.a}
              </p>
            )}
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: mobile ? 44 : 60 }}>
        <Btn size="lg" onClick={() => go("intake")} iconRight="arrowR">Start with Astra</Btn>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 14 }}>
          Free. No account needed. Plain English results.
        </p>
      </div>
    </section>
  );
}

// ── Trust section ──────────────────────────────────────────────────────────────
function TrustSection() {
  const { mobile } = useViewport();
  const items = [
    {
      ic: "shield",
      t: "Informational only",
      d: "Astra helps you understand your options. She does not make medical decisions and never claims to.",
    },
    {
      ic: "layers",
      t: "No data stored",
      d: "Your profile and search results are not saved anywhere. Nothing is shared with third parties.",
    },
    {
      ic: "hospital",
      t: "WHO-recognised data",
      d: "Every trial comes from the ISRCTN registry, the UK's primary clinical study database, run by the NIHR.",
    },
  ];

  return (
    <section style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: mobile ? "20px 22px 60px" : "30px 22px 80px" }}>
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: "var(--r-xl)", padding: mobile ? "28px 22px" : "40px 44px",
        backdropFilter: "blur(14px)",
        display: "grid", gridTemplateColumns: mobile ? "1fr" : "repeat(3, 1fr)",
        gap: mobile ? 28 : 40,
      }}>
        {items.map((c, i) => (
          <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              display: "grid", placeItems: "center",
              background: "color-mix(in oklch, var(--a2) 10%, transparent)",
              border: "1px solid color-mix(in oklch, var(--a2) 22%, transparent)",
              color: "var(--a2)",
            }}>
              <Icon name={c.ic} size={19} />
            </div>
            <div>
              <h3 style={{ fontSize: 16, marginBottom: 6, fontWeight: 700 }}>{c.t}</h3>
              <p style={{ margin: 0, fontSize: 14, color: "var(--text-2)", lineHeight: 1.6 }}>{c.d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Hero ───────────────────────────────────────────────────────────────────────
function Hero({ go }) {
  const { mobile, narrow } = useViewport();
  const orbSize = mobile ? 200 : narrow ? 260 : 320;

  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* ── Main hero ── */}
      <section style={{
        maxWidth: "var(--maxw)", margin: "0 auto",
        padding: mobile ? "30px 22px 60px" : "60px 22px 90px",
        display: "grid", gridTemplateColumns: mobile ? "1fr" : "1.05fr 0.95fr",
        gap: mobile ? 28 : 40, alignItems: "center",
      }}>
        {/* left */}
        <div className="cm-fade-up" style={{ order: mobile ? 2 : 1, textAlign: mobile ? "center" : "left" }}>
          <Eyebrow style={{ justifyContent: mobile ? "center" : "flex-start" }}>Your AI trial companion</Eyebrow>
          <h1 style={{ fontSize: mobile ? "clamp(2.4rem,11vw,3.2rem)" : "clamp(3rem,5.4vw,4.6rem)", margin: "20px 0 0", letterSpacing: "-0.035em" }}>
            Meet{" "}
            <span style={{ background: "linear-gradient(110deg,var(--a1),var(--a2) 55%,var(--a3))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Astra
            </span>.<br />
            She helps you find trials<br />that may fit your life.
          </h1>
          <p style={{ fontSize: mobile ? 16 : 18.5, color: "var(--text-2)", margin: "22px 0 0", maxWidth: 480, marginLeft: mobile ? "auto" : 0, marginRight: mobile ? "auto" : 0, lineHeight: 1.65 }}>
            Astra reads the small print on 14,000+ UK clinical trials, checks each one against your profile, and explains the results in plain English.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 30, flexWrap: "wrap", justifyContent: mobile ? "center" : "flex-start" }}>
            <Btn size="lg" onClick={() => go("intake")} iconRight="arrowR">Start with Astra</Btn>
            <Btn size="lg" variant="ghost" onClick={() => go("about")}>How it works</Btn>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 26, flexWrap: "wrap", justifyContent: mobile ? "center" : "flex-start" }}>
            {[
              ["shield", "WHO-recognised registry"],
              ["spark", "Reasoned by Claude"],
              ["pulse", "Free. No account."],
            ].map(([ic, t]) => (
              <span key={t} style={{
                display: "inline-flex", alignItems: "center", gap: 7,
                fontSize: 12.5, color: "var(--text-3)",
                border: "1px solid var(--border-soft)", borderRadius: 999,
                padding: "6px 13px", background: "var(--surface)",
              }}>
                <Icon name={ic} size={14} style={{ color: "var(--a2)" }} /> {t}
              </span>
            ))}
          </div>
        </div>

        {/* right */}
        <div className="cm-fade" style={{ order: mobile ? 1 : 2, position: "relative", display: "grid", placeItems: "center", minHeight: orbSize * 1.1 }}>
          <AgentOrb size={orbSize} state="idle" />
          <div style={{
            position: "absolute", bottom: mobile ? "2%" : "8%", right: mobile ? "2%" : "-2%",
            background: "var(--surface-solid)", border: "1px solid var(--border)",
            borderRadius: "16px 16px 16px 4px", padding: "11px 15px", maxWidth: 230,
            boxShadow: "0 12px 40px -12px rgba(0,0,0,0.6)", backdropFilter: "blur(10px)",
          }}>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--text)", lineHeight: 1.5 }}>
              "Hi, I'm Astra. Tell me about you and I'll do the reading for you."
            </p>
          </div>
        </div>
      </section>

      {/* ── How Astra helps ── */}
      <section style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: mobile ? "0 22px 50px" : "0 22px 70px" }}>
        <Eyebrow style={{ justifyContent: "center", marginBottom: 16 }}>How Astra helps</Eyebrow>
        <h2 style={{ textAlign: "center", fontSize: mobile ? "clamp(1.8rem,7vw,2.4rem)" : "clamp(2rem,4vw,2.8rem)", marginBottom: mobile ? 28 : 44, letterSpacing: "-0.025em" }}>
          More than a search box
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "repeat(3,1fr)", gap: 14 }}>
          {[
            {
              ic: "dna",
              t: "Reads real criteria",
              d: "Astra pulls the actual inclusion and exclusion rules, not a keyword guess. She reads the same documents the trial team uses.",
            },
            {
              ic: "pulse",
              t: "Shows her working",
              d: "Watch every search and decision happen live. You can trace the reasoning from query to verdict.",
            },
            {
              ic: "message",
              t: "Answers your questions",
              d: "Ask things like \"Am I too old?\" or \"What does HbA1c mean?\" and get a plain, honest answer.",
            },
          ].map((c, i) => (
            <Glass key={i} pad={22} style={{ animationDelay: `${i * 0.07}s` }} className="cm-fade-up">
              <div style={{
                width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center",
                background: "color-mix(in oklch, var(--a2) 12%, transparent)",
                border: "1px solid color-mix(in oklch, var(--a2) 25%, transparent)",
                color: "var(--a2)", marginBottom: 14,
              }}>
                <Icon name={c.ic} size={20} />
              </div>
              <h3 style={{ fontSize: 18, marginBottom: 6 }}>{c.t}</h3>
              <p style={{ margin: 0, fontSize: 14.5, color: "var(--text-2)", lineHeight: 1.55 }}>{c.d}</p>
            </Glass>
          ))}
        </div>
      </section>

      {/* ── Trust ── */}
      <TrustSection />

      {/* ── FAQ ── */}
      <FAQSection go={go} />
    </div>
  );
}

Object.assign(window, { Nav, Hero, useViewport });
