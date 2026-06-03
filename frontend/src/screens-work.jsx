// ── Astra at work — calls backend, shows a clean loading state, then results ──

function AgentWork({ go, profile, findTrials }) {
  const { mobile } = useViewport();
  const [phase, setPhase] = React.useState("searching"); // searching | done | error
  const [errorMsg, setErrorMsg] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    setPhase("searching");
    setErrorMsg("");

    findTrials()
      .then(() => {
        if (!cancelled) {
          setPhase("done");
          setTimeout(() => { if (!cancelled) go("results"); }, 800);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err?.message || "Astra could not reach the trial matching backend.");
          setPhase("error");
        }
      });

    return () => { cancelled = true; };
  }, [findTrials]);

  const orbState = phase === "done" ? "happy" : phase === "error" ? "idle" : "thinking";

  const messages = {
    searching: ["Searching the ISRCTN registry", "Reading eligibility criteria", "Assessing your profile"],
  };

  return (
    <div style={{
      position: "relative", zIndex: 1,
      minHeight: "calc(100vh - 66px)",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: mobile ? "40px 22px" : "60px 22px",
      textAlign: "center",
    }}>
      <style>{`
        @keyframes cm-ping { 0% { transform: scale(1); opacity: .6; } 100% { transform: scale(1.9); opacity: 0; } }
        @keyframes cm-bounce { 0%, 100% { transform: translateY(0); opacity: .4; } 50% { transform: translateY(-4px); opacity: 1; } }
      `}</style>

      <AgentOrb size={mobile ? 140 : 180} state={orbState} />

      <div style={{ marginTop: 32, maxWidth: 420 }}>
        {phase === "searching" && (
          <>
            <h2 className="cm-fade" style={{ fontSize: mobile ? 22 : 28, marginBottom: 12, letterSpacing: "-0.02em" }}>
              Astra is on it
            </h2>
            <p style={{ fontSize: mobile ? 15 : 17, color: "var(--text-2)", lineHeight: 1.65, marginBottom: 28 }}>
              She is searching the ISRCTN registry and reading the eligibility criteria for{" "}
              <b style={{ color: "var(--text)" }}>{profile.condition || "your condition"}</b>.
              This usually takes 20 to 40 seconds.
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13, color: "var(--text-3)", fontFamily: "var(--ff-mono)" }}>
              <span style={{ display: "inline-flex", gap: 5 }}>
                {[0, 1, 2].map((i) => (
                  <span key={i} style={{ width: 5, height: 5, borderRadius: 99, background: "var(--a2)", animation: `cm-bounce 1s ${i * 0.15}s infinite` }} />
                ))}
              </span>
              working
            </div>
          </>
        )}

        {phase === "done" && (
          <>
            <h2 className="cm-fade" style={{ fontSize: mobile ? 22 : 28, marginBottom: 10, letterSpacing: "-0.02em" }}>
              All done
            </h2>
            <p style={{ fontSize: mobile ? 15 : 17, color: "var(--text-2)", lineHeight: 1.65 }}>
              Taking you to your results now.
            </p>
          </>
        )}

        {phase === "error" && (
          <>
            <h2 className="cm-fade" style={{ fontSize: mobile ? 22 : 26, marginBottom: 12, letterSpacing: "-0.02em" }}>
              Something went wrong
            </h2>
            <p style={{ fontSize: 15, color: "var(--text-2)", lineHeight: 1.65, marginBottom: 8 }}>
              {errorMsg}
            </p>
            <p style={{ fontSize: 13.5, color: "var(--text-3)", lineHeight: 1.6, marginBottom: 28 }}>
              Please check that the backend is running on port 5000, then try again.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <Btn onClick={() => go("intake")} icon="arrowL" variant="ghost">Back to intake</Btn>
              <Btn onClick={() => go("results")} iconRight="arrowR">See what was found</Btn>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { AgentWork });
