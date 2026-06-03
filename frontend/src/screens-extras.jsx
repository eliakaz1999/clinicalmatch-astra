// ── Chat modal · Compare modal · Export · How-it-works ──────────────────────────

function exportReport(profile, trials, result = {}) {
  const L = [];
  L.push("CLINICALMATCH, TRIAL SUMMARY", "Prepared by Astra · " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), "");
  L.push("YOUR PROFILE", "Condition: " + (profile.condition || "—"));
  if (profile.age) L.push("Age: " + profile.age);
  if (profile.sex) L.push("Sex: " + profile.sex);
  if (profile.details) L.push("Notes: " + profile.details);
  L.push("", "SUMMARY", result.summary || window.RESULT_SUMMARY, "");
  trials.forEach((t, i) => {
    L.push(`TRIAL ${i + 1} — ${t.acronym} (${t.id})`, t.title, `Verdict: ${t.verdict} · Astra confidence ${t.confidence}%`, t.plain_english);
    if (t.matching_factors?.length) L.push("Why you fit: " + t.matching_factors.join("; "));
    if (t.concerns?.length) L.push("Worth discussing: " + t.concerns.join("; "));
    L.push(`More: ${t.url || `https://www.isrctn.com/${t.id}`}`, "");
  });
  L.push("NEXT STEPS", result.next_steps || window.NEXT_STEPS, "", result.disclaimer || window.DISCLAIMER);
  const blob = new Blob([L.join("\n")], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `clinicalmatch-${(profile.condition || "trials").replace(/\s+/g, "-").toLowerCase()}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function Modal({ children, onClose, maxW = 560 }) {
  React.useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div onClick={onClose} className="cm-fade" style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(4,8,9,0.7)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} className="cm-fade-up" style={{ width: "100%", maxWidth: maxW, maxHeight: "88vh", display: "flex", flexDirection: "column", background: "var(--surface-solid)", border: "1px solid var(--border)", borderRadius: "var(--r-lg)", overflow: "hidden", boxShadow: "0 40px 100px -30px rgba(0,0,0,0.8)" }}>
        {children}
      </div>
    </div>
  );
}

function ChatModal({ trial, onClose }) {
  const [msgs, setMsgs] = React.useState([{ role: "astra", text: `Hi, I'm Astra. Ask me anything about ${trial.acronym}, and I'll answer from what the trial actually says.` }]);
  const [input, setInput] = React.useState("");
  const [typing, setTyping] = React.useState(false);
  const endRef = React.useRef(null);
  React.useEffect(() => { endRef.current?.parentNode && (endRef.current.parentNode.scrollTop = endRef.current.parentNode.scrollHeight); }, [msgs, typing]);

  const send = async (preset) => {
    const q = (preset || input).trim();
    if (!q || typing) return;
    setInput(""); setMsgs((m) => [...m, { role: "user", text: q }]); setTyping(true);
    try {
      const response = await fetch("/api/trial-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trial, question: q }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not answer that question");
      setMsgs((m) => [...m, { role: "astra", text: payload.answer || window.CHAT_DEFAULT }]);
    } catch (err) {
      setMsgs((m) => [...m, { role: "astra", text: `${err?.message || "Astra could not reach the chat backend."}\n\nYou can still use the eligibility breakdown and trial link, and check details with your GP or specialist.` }]);
    } finally {
      setTyping(false);
    }
  };
  const suggestions = ["Am I too old for this?", "What does HbA1c mean here?", "How far would I travel?"];

  return (
    <Modal onClose={onClose} maxW={540}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
        <AgentOrb size={42} state="idle" orbit={false} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "var(--ff-display)", fontWeight: 700, fontSize: 16 }}>Ask Astra</div>
          <div style={{ fontFamily: "var(--ff-mono)", fontSize: 11.5, color: "var(--text-3)" }}>{trial.acronym} · {trial.id}</div>
        </div>
        <button onClick={onClose} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 99, width: 32, height: 32, display: "grid", placeItems: "center", cursor: "pointer", color: "var(--text-2)" }}><Icon name="x" size={16} /></button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{ maxWidth: "82%", padding: "11px 15px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
              background: m.role === "user" ? "linear-gradient(120deg,var(--a1),var(--a2))" : "var(--surface-2)",
              color: m.role === "user" ? "var(--accent-ink)" : "var(--text)", fontSize: 14.5, lineHeight: 1.55, whiteSpace: "pre-wrap",
              border: m.role === "user" ? "none" : "1px solid var(--border)", fontWeight: m.role === "user" ? 500 : 400 }}>{m.text}</div>
          </div>
        ))}
        {typing && (
          <div style={{ display: "flex", gap: 5, padding: "12px 15px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "16px 16px 16px 4px", width: "fit-content" }}>
            {[0, 1, 2].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 99, background: "var(--text-3)", animation: `cm-bounce 1s ${i * 0.15}s infinite` }} />)}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {msgs.length < 3 && !typing && (
        <div style={{ display: "flex", gap: 7, padding: "0 20px 12px", flexWrap: "wrap" }}>
          {suggestions.map((s) => (
            <button key={s} onClick={() => send(s)} style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-2)", borderRadius: 999, padding: "7px 12px", fontSize: 12.5, cursor: "pointer", fontFamily: "var(--ff-body)" }}>{s}</button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} onFocus={onFocusRing} onBlur={onBlurRing}
          placeholder="Ask about eligibility, schedule, location…" style={{ ...inputStyle, padding: "11px 14px", fontSize: 14.5 }} />
        <Btn icon="send" onClick={() => send()} disabled={!input.trim() || typing} style={{ padding: "11px 16px" }} />
      </div>
    </Modal>
  );
}

function CompareModal({ trials, onClose }) {
  const { mobile } = useViewport();
  const [a, setA] = React.useState(0);
  const [b, setB] = React.useState(Math.min(1, trials.length - 1));
  const tA = trials[a], tB = trials[b];
  if (!tA || !tB) return null;
  const rows = [
    ["Verdict", (t) => <VerdictBadge verdict={t.verdict} size="sm" />],
    ["Confidence", (t) => <span style={{ fontFamily: "var(--ff-mono)", color: (VERDICT[t.verdict] || VERDICT["Possibly Eligible"]).c, fontWeight: 600 }}>{t.confidence}%</span>],
    ["Phase", (t) => t.phase],
    ["Nearest site", (t) => t.distance],
    ["Commitment", (t) => t.duration],
    ["Why you fit", (t) => <ul style={{ margin: 0, paddingLeft: 16 }}>{(t.matching_factors || []).slice(0, 3).map((f, i) => <li key={i} style={{ marginBottom: 4 }}>{f}</li>)}</ul>],
    ["Worth discussing", (t) => <ul style={{ margin: 0, paddingLeft: 16 }}>{(t.concerns || []).map((f, i) => <li key={i} style={{ marginBottom: 4 }}>{f}</li>)}</ul>],
  ];
  const Sel = ({ val, set }) => (
    <select value={val} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", padding: "9px 12px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text)", fontSize: 13.5, fontFamily: "var(--ff-body)", outline: "none", cursor: "pointer" }}>
      {trials.map((t, i) => <option key={i} value={i} style={{ background: "#11171a" }}>{t.acronym} — {t.title.slice(0, 32)}…</option>)}
    </select>
  );
  return (
    <Modal onClose={onClose} maxW={720}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, display: "grid", placeItems: "center", background: "color-mix(in oklch,var(--a2) 12%,transparent)", border: "1px solid color-mix(in oklch,var(--a2) 25%,transparent)", color: "var(--a2)" }}><Icon name="compare" size={20} /></div>
        <div style={{ flex: 1, fontFamily: "var(--ff-display)", fontWeight: 700, fontSize: 17 }}>Compare trials</div>
        <button onClick={onClose} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 99, width: 32, height: 32, display: "grid", placeItems: "center", cursor: "pointer", color: "var(--text-2)" }}><Icon name="x" size={16} /></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
        <Sel val={a} set={setA} /><Sel val={b} set={setB} />
      </div>
      <div style={{ overflowY: "auto", padding: "4px 20px 20px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {rows.map(([label, fn], i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <td style={{ padding: "13px 10px 13px 0", fontFamily: "var(--ff-mono)", fontSize: 10.5, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", verticalAlign: "top", width: mobile ? 90 : 130 }}>{label}</td>
                <td style={{ padding: "13px 12px", fontSize: 13.5, color: "var(--text-2)", verticalAlign: "top", lineHeight: 1.5, borderLeft: "1px solid var(--border-soft)" }}>{fn(tA)}</td>
                <td style={{ padding: "13px 12px", fontSize: 13.5, color: "var(--text-2)", verticalAlign: "top", lineHeight: 1.5, borderLeft: "1px solid var(--border-soft)" }}>{fn(tB)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}

// ── How it works ────────────────────────────────────────────────────────────────
function About({ go }) {
  const { mobile } = useViewport();
  const steps = [
    { ic: "user", t: "You tell Astra about you", d: "Condition, age, and anything else that matters. Plain words are fine. You do not need medical codes or exact diagnoses." },
    { ic: "search", t: "She searches ISRCTN", d: "Astra searches the WHO-recognised UK registry across 14,000+ studies, trying several search terms to find as much as possible." },
    { ic: "dna", t: "She reads the real criteria", d: "For each promising trial, she reads the actual inclusion and exclusion rules, then works through them against your profile, step by step." },
    { ic: "message", t: "You get plain-English answers", d: "A clear verdict, a confidence score, and a chat where you can ask follow-up questions. Answers come from the actual trial data." },
  ];
  return (
    <div style={{ position: "relative", zIndex: 1, maxWidth: 820, margin: "0 auto", padding: mobile ? "30px 20px 80px" : "56px 22px 100px" }}>
      <div style={{ display: "grid", placeItems: "center", marginBottom: 8 }}><AgentOrb size={mobile ? 150 : 200} state="idle" /></div>
      <Eyebrow style={{ justifyContent: "center", marginTop: 18 }}>How Astra works</Eyebrow>
      <h1 style={{ textAlign: "center", fontSize: mobile ? "clamp(2rem,9vw,2.6rem)" : "clamp(2.6rem,5vw,3.6rem)", margin: "16px auto 0", maxWidth: 600, letterSpacing: "-0.03em" }}>
        An agent that does the reading for you
      </h1>
      <p style={{ textAlign: "center", color: "var(--text-2)", fontSize: mobile ? 16 : 18, maxWidth: 560, margin: "18px auto 0", lineHeight: 1.6 }}>
        Astra isn't a search box. She's an AI agent who decides what to look up, reads the fine print, and explains what it means for you, showing every step along the way.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: 16, marginTop: 44 }}>
        {steps.map((s, i) => (
          <Glass key={i} pad={24} className="cm-fade-up" style={{ animationDelay: `${i * 0.06}s` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <span style={{ fontFamily: "var(--ff-mono)", fontSize: 13, color: "var(--text-3)" }}>0{i + 1}</span>
              <div style={{ width: 38, height: 38, borderRadius: 11, display: "grid", placeItems: "center", background: "color-mix(in oklch,var(--a2) 12%,transparent)", border: "1px solid color-mix(in oklch,var(--a2) 24%,transparent)", color: "var(--a2)" }}><Icon name={s.ic} size={19} /></div>
            </div>
            <h3 style={{ fontSize: 19, marginBottom: 7 }}>{s.t}</h3>
            <p style={{ margin: 0, color: "var(--text-2)", fontSize: 14.5, lineHeight: 1.55 }}>{s.d}</p>
          </Glass>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 44 }}>
        <Btn size="lg" onClick={() => go("intake")} iconRight="arrowR">Start with Astra</Btn>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 14 }}>Free · No account needed · Plain-English results</p>
      </div>
    </div>
  );
}

Object.assign(window, { ChatModal, CompareModal, About, exportReport, Modal });
