// ── Results + Trial cards + Eligibility breakdown ───────────────────────────────

function Meta({ icon, children }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-2)" }}>
      <Icon name={icon} size={14} style={{ color: "var(--text-3)" }} /> {children}
    </span>
  );
}

function CriteriaList({ title, items, kind }) {
  const good = kind === "in";
  const c = good ? "var(--good)" : "var(--bad)";
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 10 }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
        {(items || []).map((t, i) => (
          <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
            <span style={{ width: 18, height: 18, borderRadius: 6, flexShrink: 0, marginTop: 1, display: "grid", placeItems: "center", color: c, background: `color-mix(in oklch, ${c} 14%, transparent)` }}>
              <Icon name={good ? "check" : "x"} size={11} sw={2.4} />
            </span>
            <span style={{ fontSize: 13.5, color: "var(--text-2)", lineHeight: 1.5 }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrialCard({ trial, index, saved, onSave, onChat }) {
  const { mobile } = useViewport();
  const [open, setOpen] = React.useState(false);
  const v = VERDICT[trial.verdict];
  return (
    <Glass pad={0} style={{ overflow: "hidden", animationDelay: `${index * 0.08}s` }} className="cm-fade-up">
      <div style={{ padding: mobile ? 20 : 26 }}>
        {/* top row */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--ff-display)", fontWeight: 700, fontSize: 13, letterSpacing: "0.04em", color: "var(--a2)", background: "color-mix(in oklch,var(--a2) 12%,transparent)", border: "1px solid color-mix(in oklch,var(--a2) 28%,transparent)", borderRadius: 8, padding: "4px 10px" }}>{trial.acronym}</span>
            <span style={{ fontFamily: "var(--ff-mono)", fontSize: 12, color: "var(--text-3)" }}>{trial.id}</span>
            <span style={{ fontSize: 12, color: "var(--good)", display: "inline-flex", alignItems: "center", gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: 99, background: "var(--good)", boxShadow: "0 0 8px var(--good)" }} />{trial.status}
            </span>
          </div>
          <VerdictBadge verdict={trial.verdict} />
        </div>

        <h3 style={{ fontSize: mobile ? 19 : 22, lineHeight: 1.15, marginBottom: 14 }}>{trial.title}</h3>

        {/* confidence */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
            <span style={{ fontSize: 12.5, color: "var(--text-3)", fontFamily: "var(--ff-mono)", letterSpacing: "0.06em" }}>ASTRA'S CONFIDENCE</span>
          </div>
          <Confidence value={trial.confidence} verdict={trial.verdict} />
        </div>

        <p style={{ margin: "0 0 16px", fontSize: 15, color: "var(--text-2)", lineHeight: 1.6 }}>{trial.plain_english}</p>

        {/* meta */}
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: 4 }}>
          <Meta icon="flask">{trial.phase}</Meta>
          <Meta icon="pin">{trial.distance}</Meta>
          <Meta icon="clock">{trial.duration}</Meta>
        </div>

        {/* expand */}
        {open && (
          <div className="cm-fade" style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--border-soft)", display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "grid", gridTemplateColumns: mobile ? "1fr" : "1fr 1fr", gap: 22 }}>
              <div>
                <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--good)", marginBottom: 10 }}>Why you fit</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {(trial.matching_factors || []).map((f, i) => (
                    <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                      <span style={{ color: "var(--good)", marginTop: 1 }}><Icon name="check" size={14} sw={2.4} /></span>
                      <span style={{ fontSize: 13.5, color: "var(--text-2)", lineHeight: 1.5 }}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--maybe)", marginBottom: 10 }}>Worth discussing</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {(trial.concerns || []).map((f, i) => (
                    <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
                      <span style={{ color: "var(--maybe)", marginTop: 1 }}><Icon name="alert" size={13} sw={2.2} /></span>
                      <span style={{ fontSize: 13.5, color: "var(--text-2)", lineHeight: 1.5 }}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
              <CriteriaList title="Inclusion criteria" items={trial.inclusion} kind="in" />
              <CriteriaList title="Exclusion criteria" items={trial.exclusion} kind="ex" />
            </div>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: 13, color: "var(--text-3)", borderTop: "1px solid var(--border-soft)", paddingTop: 16 }}>
              <span><b style={{ color: "var(--text-2)", fontWeight: 600 }}>Sponsor:</b> {trial.sponsor}</span>
              <span><b style={{ color: "var(--text-2)", fontWeight: 600 }}>Intervention:</b> {trial.intervention}</span>
            </div>
          </div>
        )}
      </div>

      {/* footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: mobile ? "12px 16px" : "13px 20px", borderTop: "1px solid var(--border-soft)", background: "rgba(255,255,255,0.015)", flexWrap: "wrap" }}>
        <button onClick={() => setOpen(!open)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-2)", fontSize: 13.5, fontFamily: "var(--ff-body)", display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 2px" }}>
          <Icon name="chevron" size={15} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
          {open ? "Hide breakdown" : "Eligibility breakdown"}
        </button>
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="quiet" icon="message" onClick={() => onChat(trial)}>Ask Astra</Btn>
        <Btn size="sm" variant={saved ? "accentSoft" : "ghost"} icon={saved ? "bookmarkFill" : "bookmark"} onClick={() => onSave(trial)}>{saved ? "Saved" : "Save"}</Btn>
      </div>
    </Glass>
  );
}

function Results({ go, profile, result, shortlist, setShortlist, openChat, openCompare }) {
  const { mobile } = useViewport();
  const [tab, setTab] = React.useState("all");
  const all = result?.trials?.length ? result.trials : [];
  const isSaved = (t) => shortlist.some((x) => x.id === t.id);
  const toggle = (t) => setShortlist((s) => isSaved(t) ? s.filter((x) => x.id !== t.id) : [...s, t]);
  const shown = tab === "all" ? all : shortlist;
  const likely = all.filter((t) => t.verdict === "Likely Eligible").length;
  const summary = result?.summary || "Astra has not run a search yet.";
  const totalFound = result?.total_found || all.length;
  const nextSteps = result?.next_steps || window.NEXT_STEPS;
  const disclaimer = result?.disclaimer || window.DISCLAIMER;

  return (
    <div style={{ position: "relative", zIndex: 1, maxWidth: 760, margin: "0 auto", padding: mobile ? "26px 18px 90px" : "42px 22px 100px" }}>
      {/* Astra summary */}
      <div className="cm-fade-up" style={{ display: "flex", gap: 18, alignItems: "flex-start", marginBottom: 26, flexDirection: mobile ? "column" : "row" }}>
        <AgentOrb size={mobile ? 72 : 96} state="happy" orbit={!mobile} style={{ flexShrink: 0 }} />
        <div>
          <Eyebrow>Astra · assessment ready</Eyebrow>
          <p style={{ fontSize: mobile ? 17 : 19, color: "var(--text)", margin: "12px 0 0", lineHeight: 1.55, fontFamily: "var(--ff-display)", fontWeight: 500, letterSpacing: "-0.01em" }}>{summary}</p>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12.5, color: "var(--good)", background: "var(--good-bg)", border: "1px solid color-mix(in oklch,var(--good) 28%,transparent)", borderRadius: 999, padding: "4px 12px", fontWeight: 600 }}>{likely} likely matches</span>
            <span style={{ fontSize: 12.5, color: "var(--text-2)", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 999, padding: "4px 12px" }}>{all.length} trials assessed</span>
            <span style={{ fontSize: 12.5, color: "var(--text-2)", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 999, padding: "4px 12px" }}>{totalFound} found in registry</span>
          </div>
        </div>
      </div>

      {/* controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 3, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 999, padding: 3 }}>
          {[["all", `All ${all.length}`], ["saved", `Saved ${shortlist.length}`]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{
              border: "none", cursor: "pointer", borderRadius: 999, padding: "8px 16px", fontSize: 13.5, fontFamily: "var(--ff-display)", fontWeight: 600,
              background: tab === id ? "linear-gradient(120deg,var(--a1),var(--a2))" : "transparent",
              color: tab === id ? "var(--accent-ink)" : "var(--text-2)", transition: "all .18s" }}>{label}</button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="compare" onClick={openCompare} disabled={all.length < 2}>Compare</Btn>
        <Btn size="sm" variant="ghost" icon="download" onClick={() => window.exportReport(profile, shortlist.length ? shortlist : all, result)}>Export</Btn>
      </div>

      {/* cards */}
      {shown.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {shown.map((t, i) => <TrialCard key={t.id} trial={t} index={i} saved={isSaved(t)} onSave={toggle} onChat={openChat} />)}
        </div>
      ) : (
        <Glass style={{ textAlign: "center", padding: 44 }}>
          <div style={{ display: "grid", placeItems: "center", marginBottom: 14 }}><AgentOrb size={72} state="idle" orbit={false} /></div>
          <h3 style={{ fontSize: 20, marginBottom: 6 }}>{tab === "saved" ? "No saved trials yet" : "No trials to show yet"}</h3>
          <p style={{ color: "var(--text-2)", margin: 0, fontSize: 14.5 }}>{tab === "saved" ? <>Tap <b style={{ color: "var(--text)" }}>Save</b> on any trial to keep it here for your appointment.</> : "Start a search from the intake screen to get live matches."}</p>
        </Glass>
      )}

      {/* next steps + disclaimer */}
      <Glass style={{ marginTop: 24 }} pad={mobile ? 20 : 26}>
        <div style={{ fontFamily: "var(--ff-mono)", fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--a2)", marginBottom: 10 }}>What to do next</div>
        <p style={{ margin: 0, fontSize: 15, color: "var(--text-2)", lineHeight: 1.6 }}>{nextSteps}</p>
      </Glass>
      <p style={{ display: "flex", gap: 9, alignItems: "flex-start", margin: "20px 4px 0", fontSize: 12.5, color: "var(--text-3)", lineHeight: 1.55 }}>
        <Icon name="shield" size={15} style={{ marginTop: 1, flexShrink: 0 }} /> {disclaimer}
      </p>
    </div>
  );
}

Object.assign(window, { Results, TrialCard });