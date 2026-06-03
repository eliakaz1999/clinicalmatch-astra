// ── Mock data for the ClinicalMatch / Astra prototype ───────────────────────────
// All client-side. No backend. Shaped to mirror the real ISRCTN agent output.

window.SUGGESTIONS = [
  "Type 2 diabetes", "Rheumatoid arthritis", "Parkinson's disease",
  "Breast cancer", "Crohn's disease", "Chronic migraine", "Lupus",
];

window.SAMPLE_PROFILE = {
  condition: "Type 2 diabetes",
  age: "58",
  sex: "Female",
  details: "Diagnosed 4 years ago, HbA1c around 7.8%, on metformin, based in Manchester. No kidney involvement.",
};

// The scripted agent reasoning trace shown on the "Agent at work" screen.
// kinds: think | tool | result | reason | done
window.AGENT_TRACE = [
  { kind: "think",  t: 1100, label: "Reading your profile", detail: "Type 2 diabetes · 58 · Female · Manchester" },
  { kind: "tool",   t: 1600, tool: "search_trials", arg: "type 2 diabetes", label: "Searching the ISRCTN registry", detail: "Trying a broad term first" },
  { kind: "result", t: 900,  label: "Found 23 recruiting trials", detail: "Scanning titles for relevance" },
  { kind: "tool",   t: 1500, tool: "search_trials", arg: "glycaemic control", label: "Refining with a second query", detail: "Looking for management-focused studies" },
  { kind: "result", t: 800,  label: "Found 11 more", detail: "Merged and de-duplicated to 28 candidates" },
  { kind: "reason", t: 1400, label: "Ranking by relevance", detail: "Weighing condition, age band, location and recruitment status" },
  { kind: "tool",   t: 1600, tool: "get_trial_details", arg: "ISRCTN74892013", label: "Reading full eligibility criteria", detail: "GLIMPSE, pulling inclusion & exclusion" },
  { kind: "reason", t: 1500, label: "Evaluating eligibility", detail: "Age 58 sits inside 40–75 · HbA1c 7.8% meets ≥7.0% threshold" },
  { kind: "tool",   t: 1400, tool: "get_trial_details", arg: "ISRCTN30518827", label: "Reading full eligibility criteria", detail: "RESTORE-T2D, checking medication rules" },
  { kind: "reason", t: 1300, label: "Cross-checking concerns", detail: "Metformin is permitted · prior insulin would exclude" },
  { kind: "tool",   t: 1300, tool: "get_trial_details", arg: "ISRCTN56120934", label: "Reading full eligibility criteria", detail: "STRIDE, diet & exercise arm" },
  { kind: "done",   t: 700,  label: "Assessment complete", detail: "3 strong matches written up in plain English" },
];

window.RESULT_SUMMARY =
  "I found 28 recruiting UK trials for type 2 diabetes and read the full criteria for the most promising ones. Three look like a strong fit for your profile, and one sits comfortably inside every eligibility window.";

window.NEXT_STEPS =
  "Save any trials that look right for you, then take the exported summary to your GP or diabetes specialist. They can confirm the finer eligibility details and arrange a screening visit if needed.";

window.DISCLAIMER =
  "Astra gives general information to help you have a better conversation with your clinician. It is not medical advice. Always speak to your GP or specialist before joining any clinical trial.";

window.MOCK_TRIALS = [
  {
    id: "ISRCTN74892013",
    acronym: "GLIMPSE",
    title: "Continuous glucose monitoring to improve glycaemic control in type 2 diabetes",
    verdict: "Likely Eligible",
    confidence: 88,
    status: "Recruiting",
    phase: "Phase III",
    location: "8 NHS sites · incl. Manchester Royal Infirmary",
    distance: "2.4 mi away",
    sponsor: "University of Manchester",
    intervention: "Continuous glucose monitor + tailored coaching app",
    duration: "12 months · 5 clinic visits",
    plain_english:
      "This trial tests whether a wearable glucose monitor plus a coaching app helps people manage blood sugar better than standard care. It's recruiting people much like you, and there's a site close to home.",
    matching_factors: [
      "Your age (58) is inside the 40–75 range",
      "HbA1c of 7.8% meets the ≥7.0% requirement",
      "Metformin is allowed, and encouraged",
      "A recruiting site is 2.4 miles away",
    ],
    concerns: [
      "Requires wearing a sensor continuously for 12 months",
      "You'd need to be willing to use a smartphone app daily",
    ],
    inclusion: [
      "Adults aged 40–75 with a type 2 diabetes diagnosis ≥ 12 months ago",
      "HbA1c between 7.0% and 10.0%",
      "Currently taking metformin (with or without one other oral agent)",
      "Able to use a smartphone application",
    ],
    exclusion: [
      "Current or prior insulin therapy",
      "eGFR below 45 (significant kidney impairment)",
      "Pregnancy or planning pregnancy during the study",
    ],
  },
  {
    id: "ISRCTN30518827",
    acronym: "RESTORE-T2D",
    title: "Low-energy diet programme for remission of early type 2 diabetes",
    verdict: "Possibly Eligible",
    confidence: 61,
    status: "Recruiting",
    phase: "Phase II",
    location: "6 NHS sites · nearest Leeds (38 mi)",
    distance: "38 mi away",
    sponsor: "NIHR / University of Leeds",
    intervention: "Structured low-energy diet + dietitian support",
    duration: "18 months · monthly visits",
    plain_english:
      "A structured diet programme aiming to put early type 2 diabetes into remission. You may qualify, but it targets people diagnosed more recently, so your 4-year history is worth discussing.",
    matching_factors: [
      "Your age fits the 18–65 range",
      "Metformin use is compatible with the programme",
    ],
    concerns: [
      "Best suited to diagnosis within the last 6 years, you're at 4, so borderline-good",
      "Nearest site is 38 miles away, with monthly visits",
      "Requires a strict low-energy diet for 12 weeks",
    ],
    inclusion: [
      "Adults aged 18–65 with type 2 diabetes diagnosed in the last 6 years",
      "BMI of 27 or above",
      "Not currently on insulin",
    ],
    exclusion: [
      "Insulin therapy",
      "Recent cardiovascular event (last 6 months)",
      "Eating disorder history",
    ],
  },
  {
    id: "ISRCTN56120934",
    acronym: "STRIDE",
    title: "Supervised exercise and activity coaching for type 2 diabetes",
    verdict: "Likely Eligible",
    confidence: 79,
    status: "Recruiting",
    phase: "Phase II",
    location: "4 NHS sites · incl. Salford (4.1 mi)",
    distance: "4.1 mi away",
    sponsor: "Manchester Metropolitan University",
    intervention: "12-week supervised exercise + activity tracker",
    duration: "9 months · weekly sessions then monthly",
    plain_english:
      "A supervised exercise programme with an activity tracker, designed to improve blood sugar and fitness. The criteria are broad and a site is close by, so this looks like a comfortable fit.",
    matching_factors: [
      "Open to adults 40–80, you're well inside",
      "No medication restrictions that affect you",
      "A recruiting site is 4.1 miles away",
      "No upper HbA1c limit",
    ],
    concerns: [
      "Weekly in-person sessions for the first 12 weeks",
      "Requires clearance from your GP to exercise",
    ],
    inclusion: [
      "Adults aged 40–80 with type 2 diabetes",
      "Able to take part in light-to-moderate exercise",
      "GP confirmation of fitness to participate",
    ],
    exclusion: [
      "Unstable angina or recent heart attack",
      "Severe mobility-limiting condition",
    ],
  },
  {
    id: "ISRCTN90233417",
    acronym: "GUARD",
    title: "Novel oral agent versus placebo for cardiovascular risk in diabetes",
    verdict: "Unlikely Eligible",
    confidence: 24,
    status: "Recruiting",
    phase: "Phase III",
    location: "12 NHS sites · incl. Manchester",
    distance: "3.0 mi away",
    sponsor: "Industry-sponsored (anonymised)",
    intervention: "Investigational oral drug vs placebo",
    duration: "24 months · quarterly visits",
    plain_english:
      "A drug trial focused on reducing heart risk in people with diabetes who've already had a cardiovascular event. Because you haven't had one, you most likely wouldn't meet the entry criteria.",
    matching_factors: [
      "Your age fits the 50+ requirement",
    ],
    concerns: [
      "Requires a prior cardiovascular event, which you haven't had",
      "Placebo-controlled, so you might not receive the active drug",
      "Long 24-month commitment",
    ],
    inclusion: [
      "Adults aged 50+ with type 2 diabetes",
      "A documented cardiovascular event in the last 3 years",
      "On a stable diabetes regimen",
    ],
    exclusion: [
      "No history of cardiovascular events",
      "eGFR below 30",
    ],
  },
];

// Canned answers for the "Ask Astra" chat (keyword-matched, with a friendly default).
window.CHAT_REPLIES = [
  { match: ["age", "old", "too old", "young"], reply: "Good question. This trial accepts adults aged 40–75, and you're 58, comfortably inside that window. Age is not a barrier here. It is worth confirming with the study team, but this should not be a problem.\n\nAlways check with your GP before deciding." },
  { match: ["hba1c", "blood sugar", "glucose"], reply: "HbA1c is a measure of your average blood sugar over the last 2–3 months. This trial wants it between 7.0% and 10.0%. Yours is around 7.8%, which sits well within range.\n\nYour clinician can run a fresh test to confirm before screening." },
  { match: ["insulin", "metformin", "medication", "drug", "tablet"], reply: "You're on metformin, which this trial allows, in fact it's designed around people taking it. The one thing that would exclude you is current or past insulin use, which from your profile doesn't apply.\n\nBring your full medication list to your GP to be sure." },
  { match: ["where", "location", "site", "far", "travel", "manchester"], reply: "There's a recruiting site at Manchester Royal Infirmary, about 2.4 miles from you, plus seven other NHS sites. You'd visit roughly five times over 12 months.\n\nYour GP can help arrange the referral to the nearest site." },
  { match: ["how long", "duration", "time", "commit", "visits"], reply: "The study runs for 12 months with about five clinic visits. Between visits you'd wear the glucose sensor and check in through the app. It's a fairly light commitment compared with many drug trials.\n\nYour specialist can talk you through what each visit involves." },
];

window.CHAT_DEFAULT =
  "That's a great thing to raise with the study team. From the trial information I have, I can't say for certain, I'd rather be honest than guess. Your GP or the trial coordinator can give you a definitive answer.\n\nIs there anything about the eligibility criteria or the schedule I can help with?";
