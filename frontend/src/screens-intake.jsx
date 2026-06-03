// ── Conversational intake wizard ───────────────────────────────────────────────

function Field({ label, children, hint }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: "var(--text-3)", marginBottom: 8, letterSpacing: "0.04em", fontFamily: "var(--ff-mono)", textTransform: "uppercase" }}>{label}</label>
      {children}
      {hint && <p style={{ margin: "8px 0 0", fontSize: 12.5, color: "var(--text-3)" }}>{hint}</p>}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "14px 16px", background: "var(--surface-2)", border: "1px solid var(--border)",
  borderRadius: "var(--r)", color: "var(--text)", fontSize: 16, outline: "none", transition: "border-color .18s, box-shadow .18s",
};
function onFocusRing(e) { e.target.style.borderColor = "color-mix(in oklch, var(--a2) 55%, transparent)"; e.target.style.boxShadow = "0 0 0 4px color-mix(in oklch, var(--a2) 12%, transparent)"; }
function onBlurRing(e) { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }

function Intake({ go, profile, setProfile }) {
  const { mobile } = useViewport();
  const [step, setStep] = React.useState(0);
  const [dir, setDir] = React.useState(1);
  const steps = [
    { q: "What can I help you find a trial for?", sub: "Your condition or diagnosis — everyday words are perfect." },
    { q: "Tell me a little about you.", sub: "This helps me check age and eligibility windows." },
    { q: "Anything else I should know?", sub: "Medications, how long ago you were diagnosed, where you live — the more, the better the match." },
  ];
  const set = (k, v) => setProfile((p) => ({ ...p, [k]: v }));
  const next = () => { setDir(1); setStep((s) => Math.min(s + 1, 2)); };
  const back = () => { setDir(-1); setStep((s) => Math.max(s - 1, 0)); };
  const canNext = step === 0 ? profile.condition.trim().length > 0 : true;
  const useSample = () => { setProfile({ ...window.SAMPLE_PROFILE }); setDir(1); setStep(2); };

  return (
    <div style={{ position: "relative", zIndex: 1, minHeight: "calc(100vh - 66px)", display: "grid", placeItems: "center", padding: mobile ? "26px 18px 60px" : "40px 22px" }}>
      <div style={{ width: "100%", maxWidth: 620 }}>
        {/* Astra header */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 22, justifyContent: "center", flexDirection: mobile ? "column" : "row", textAlign: mobile ? "center" : "left" }}>
          <AgentOrb size={84} state="speaking" orbit={!mobile} />
          <div>
            <div style={{ fontFamily: "var(--ff-mono)", fontSize: 11.5, letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 4 }}>Astra · step {step + 1} of 3</div>
            <h2 key={step} className="cm-fade" style={{ fontSize: mobile ? 24 : 30, maxWidth: 420 }}>{steps[step].q}</h2>
          </div>
        </div>

        {/* progress */}
        <div style={{ display: "flex", gap: 6, marginBottom: 22, maxWidth: 280, marginLeft: "auto", marginRight: "auto" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i <= step ? "linear-gradient(90deg,var(--a1),var(--a2))" : "rgba(255,255,255,0.08)", transition: "background .3s" }} />
          ))}
        </div>

        <Glass pad={mobile ? 22 : 30}>
          <p key={"sub" + step} className="cm-fade" style={{ margin: "0 0 20px", color: "var(--text-2)", fontSize: 14.5 }}>{steps[step].sub}</p>

          <div key={step} className="cm-fade" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {step === 0 && (
              <>
                <Field label="Condition or diagnosis">
                  <input autoFocus value={profile.condition} onChange={(e) => set("condition", e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && canNext && next()} onFocus={onFocusRing} onBlur={onBlurRing}
                    placeholder="e.g. type 2 diabetes, lupus, chronic migraine" style={inputStyle} />
                </Field>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {window.SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => set("condition", s)} style={{
                      background: profile.condition === s ? "color-mix(in oklch,var(--a2) 16%,transparent)" : "var(--surface-2)",
                      border: `1px solid ${profile.condition === s ? "color-mix(in oklch,var(--a2) 40%,transparent)" : "var(--border)"}`,
                      color: profile.condition === s ? "var(--a2)" : "var(--text-2)", borderRadius: 999, padding: "7px 14px",
                      fontSize: 13.5, cursor: "pointer", transition: "all .15s", fontFamily: "var(--ff-body)" }}>{s}</button>
                  ))}
                </div>
              </>
            )}
            {step === 1 && (
              <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1.4fr", gap: 18 }}>
                <Field label="Age" hint="Optional, but helps a lot.">
                  <input type="number" min="0" max="120" value={profile.age} onChange={(e) => set("age", e.target.value)}
                    onFocus={onFocusRing} onBlur={onBlurRing} placeholder="58" style={inputStyle} />
                </Field>
                <Field label="Sex">
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {["Female", "Male", "Other", "Prefer not to say"].map((s) => (
                      <button key={s} onClick={() => set("sex", s)} style={{
                        flex: s.length > 6 ? "1 1 100%" : "1", minWidth: 0,
                        background: profile.sex === s ? "color-mix(in oklch,var(--a2) 16%,transparent)" : "var(--surface-2)",
                        border: `1px solid ${profile.sex === s ? "color-mix(in oklch,var(--a2) 40%,transparent)" : "var(--border)"}`,
                        color: profile.sex === s ? "var(--a2)" : "var(--text-2)", borderRadius: "var(--r)", padding: "12px 14px",
                        fontSize: 14, cursor: "pointer", transition: "all .15s", fontFamily: "var(--ff-body)", whiteSpace: "nowrap" }}>{s}</button>
                    ))}
                  </div>
                </Field>
              </div>
            )}
            {step === 2 && (
              <Field label="Anything else" hint="Medications, time since diagnosis, location, other conditions…">
                <textarea rows={mobile ? 4 : 5} value={profile.details} onChange={(e) => set("details", e.target.value)}
                  onFocus={onFocusRing} onBlur={onBlurRing}
                  placeholder="e.g. diagnosed 4 years ago, HbA1c ~7.8%, on metformin, based in Manchester, no kidney issues"
                  style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} />
              </Field>
            )}
          </div>

          {/* controls */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 26 }}>
            {step > 0 ? <Btn variant="quiet" icon="arrowL" onClick={back}>Back</Btn> : <span style={{ flex: "0 0 auto" }} />}
            <div style={{ flex: 1 }} />
            {step < 2
              ? <Btn onClick={next} disabled={!canNext} iconRight="arrowR">Continue</Btn>
              : <Btn onClick={() => go("work")} iconRight="spark">Find my trials</Btn>}
          </div>
        </Glass>

        {step === 0 && (
          <p style={{ textAlign: "center", marginTop: 18, fontSize: 13.5, color: "var(--text-3)" }}>
            In a hurry? <button onClick={useSample} style={{ background: "none", border: "none", color: "var(--a2)", cursor: "pointer", fontSize: 13.5, fontFamily: "var(--ff-body)", textDecoration: "underline", textUnderlineOffset: 3 }}>Try a sample profile</button>
          </p>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { Intake, Field, inputStyle, onFocusRing, onBlurRing });
