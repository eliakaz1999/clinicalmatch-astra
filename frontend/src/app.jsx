// ── App shell: routing, shared state, tweaks ────────────────────────────────────

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "aura": ["oklch(0.78 0.13 168)", "oklch(0.78 0.13 205)", "oklch(0.78 0.13 268)"],
  "displayFont": "Bricolage Grotesque",
  "irisFace": true,
  "calmMotion": false
}/*EDITMODE-END*/;

const AURA_PALETTES = [
  ["oklch(0.78 0.13 168)", "oklch(0.78 0.13 205)", "oklch(0.78 0.13 268)"], // aurora (default)
  ["oklch(0.82 0.13 140)", "oklch(0.78 0.13 172)", "oklch(0.75 0.13 205)"], // meadow
  ["oklch(0.80 0.13 205)", "oklch(0.75 0.13 250)", "oklch(0.72 0.13 292)"], // ocean
  ["oklch(0.83 0.13 75)",  "oklch(0.76 0.14 35)",  "oklch(0.72 0.13 350)"], // sunrise
];

function splitCriteria(value, fallback) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value || typeof value !== "string") return fallback;
  const parts = value
    .split(/\n+|;|(?<=\.)\s+(?=[A-Z])/)
    .map((x) => x.replace(/^[-•\d.)\s]+/, "").trim())
    .filter(Boolean);
  return parts.length ? parts.slice(0, 5) : fallback;
}

function acronymFrom(title, id) {
  const caps = (title || "").match(/\b[A-Z]{2,}\b/g);
  if (caps?.length) return caps[0].slice(0, 10);
  return (id || "TRIAL").replace("ISRCTN", "ISRCTN ").slice(0, 10).trim();
}

function confidenceFor(verdict) {
  if (verdict === "Likely Eligible") return 86;
  if (verdict === "Unlikely Eligible") return 34;
  return 62;
}

function normalizeTrial(trial) {
  const verdict = VERDICT[trial.verdict] ? trial.verdict : "Possibly Eligible";
  const id = trial.id || "ISRCTN";
  return {
    ...trial,
    id,
    acronym: trial.acronym || acronymFrom(trial.title, id),
    title: trial.title || "Clinical trial",
    verdict,
    confidence: Number(trial.confidence) || confidenceFor(verdict),
    status: trial.status || "Recruiting",
    phase: trial.phase || "Phase not listed",
    distance: trial.distance || trial.location || "UK sites listed by trial team",
    duration: trial.duration || "Schedule not listed",
    sponsor: trial.sponsor || "See trial record",
    intervention: trial.intervention || "See trial record",
    plain_english: trial.plain_english || "Astra found this trial in the registry and assessed it against your profile.",
    matching_factors: Array.isArray(trial.matching_factors) ? trial.matching_factors : [],
    concerns: Array.isArray(trial.concerns) ? trial.concerns : [],
    inclusion: splitCriteria(trial.inclusion || trial.inclusion_criteria, ["Criteria summary not returned by the registry."]),
    exclusion: splitCriteria(trial.exclusion || trial.exclusion_criteria, ["Exclusion details not returned by the registry."]),
    url: trial.url || `https://www.isrctn.com/${id}`,
  };
}

function normalizeAgentResult(result) {
  const trials = Array.isArray(result?.trials) ? result.trials.map(normalizeTrial) : [];
  return {
    summary: result?.summary || (trials.length ? "Astra found and assessed matching trials from the ISRCTN registry." : "Astra could not find a clear recruiting match for this profile."),
    trials,
    disclaimer: result?.disclaimer || "This tool provides general information only and is not medical advice. Always speak to your GP or specialist before enrolling in any clinical trial.",
    next_steps: result?.next_steps || "Save any promising trials and discuss them with your GP or specialist, who can confirm eligibility and referral routes.",
    total_found: result?.total_found || trials.length,
    error: result?.error || "",
  };
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [page, setPage] = React.useState("home");
  const [profile, setProfile] = React.useState({ condition: "", age: "", sex: "", details: "" });
  const [agentResult, setAgentResult] = React.useState(() => normalizeAgentResult({
    summary: window.RESULT_SUMMARY,
    trials: window.MOCK_TRIALS,
    disclaimer: window.DISCLAIMER,
    next_steps: window.NEXT_STEPS,
    total_found: 28,
  }));
  const [shortlist, setShortlist] = React.useState([]);
  const [chatTrial, setChatTrial] = React.useState(null);
  const [compareOpen, setCompareOpen] = React.useState(false);

  const go = React.useCallback((p) => { setPage(p); window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" }); }, []);

  const findTrials = React.useCallback(async () => {
    const response = await fetch("/api/find-trials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        condition: profile.condition,
        age: profile.age,
        gender: profile.sex,
        additional_info: profile.details,
      }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Could not find trials");
    const normalized = normalizeAgentResult(payload);
    setAgentResult(normalized);
    setShortlist([]);
    return normalized;
  }, [profile]);

  // apply tweaks → CSS vars + body classes
  React.useEffect(() => {
    const r = document.documentElement;
    const [a1, a2, a3] = t.aura || AURA_PALETTES[0];
    r.style.setProperty("--a1", a1); r.style.setProperty("--a2", a2); r.style.setProperty("--a3", a3);
    r.style.setProperty("--ff-display", `"${t.displayFont}", "Hanken Grotesk", system-ui, sans-serif`);
    document.body.classList.toggle("no-iris-face", !t.irisFace);
    document.body.classList.toggle("cm-calm", !!t.calmMotion);
  }, [t]);

  const screen = () => {
    switch (page) {
      case "about":   return <About go={go} />;
      case "intake":  return <Intake go={go} profile={profile} setProfile={setProfile} />;
      case "work":    return <AgentWork go={go} profile={profile} findTrials={findTrials} />;
      case "results": return <Results go={go} profile={profile} result={agentResult} shortlist={shortlist} setShortlist={setShortlist} openChat={setChatTrial} openCompare={() => setCompareOpen(true)} />;
      default:        return <Hero go={go} />;
    }
  };

  return (
    <>
      <style>{`
        body.no-iris-face .iris-face { display: none !important; }
        body.cm-calm *, body.cm-calm .iris * { animation: none !important; transition: none !important; }
      `}</style>
      <BackgroundAurora intensity={t.calmMotion ? 0.7 : 1} />
      <Nav go={go} page={page} />
      <main key={page} className="cm-fade">{screen()}</main>

      {chatTrial && <ChatModal trial={chatTrial} onClose={() => setChatTrial(null)} />}
      {compareOpen && <CompareModal trials={agentResult.trials} onClose={() => setCompareOpen(false)} />}

      <TweaksPanel>
        <TweakSection label="Astra's aura" />
        <TweakColor label="Palette" value={t.aura} options={AURA_PALETTES} onChange={(v) => setTweak("aura", v)} />
        <TweakToggle label="Show Astra's face" value={t.irisFace} onChange={(v) => setTweak("irisFace", v)} />
        <TweakSection label="Type & motion" />
        <TweakRadio label="Display font" value={t.displayFont} options={["Bricolage Grotesque", "Space Grotesk"]} onChange={(v) => setTweak("displayFont", v)} />
        <TweakToggle label="Calm motion" value={t.calmMotion} onChange={(v) => setTweak("calmMotion", v)} />
        <TweakSection label="Jump to" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <TweakButton label="Home" onClick={() => go("home")} />
          <TweakButton label="How it works" onClick={() => go("about")} />
          <TweakButton label="Intake" onClick={() => go("intake")} />
          <TweakButton label="Astra at work" onClick={() => go("work")} />
          <TweakButton label="Results" onClick={() => go("results")} />
          <TweakButton label="Sample data" onClick={() => { setProfile({ ...window.SAMPLE_PROFILE }); setAgentResult(normalizeAgentResult({ summary: window.RESULT_SUMMARY, trials: window.MOCK_TRIALS, disclaimer: window.DISCLAIMER, next_steps: window.NEXT_STEPS, total_found: 28 })); go("results"); }} />
        </div>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);