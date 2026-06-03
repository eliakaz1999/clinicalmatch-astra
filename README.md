# NHS Clinical Trial Agent

A Claude-powered tool that takes a patient profile, searches the ISRCTN UK clinical trials registry, and returns plain-English eligibility assessments.

## Architecture

```
frontend (React)  →  backend (Flask)  →  Claude API (tool-calling)  →  ISRCTN API
```

Claude uses three tools in sequence:
1. `search_trials` — finds relevant trials by condition keyword
2. `get_trial_details` — fetches full criteria for promising trials
3. `evaluate_eligibility` — reasons over criteria against patient profile

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
export ANTHROPIC_API_KEY=your_key_here
python app.py
```

Runs on http://localhost:5000

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on http://localhost:5173

## Project structure

```
nhs-trial-agent/
├── backend/
│   ├── app.py           # Flask server + Claude agent loop
│   └── requirements.txt
└── frontend/
    └── src/
        └── App.jsx      # React UI
```

## How the agent works

The agent runs a loop: it sends the patient profile to Claude with the three tools available. Claude decides which tools to call, in what order, and for how many trials. The loop continues until Claude returns a final JSON response with the matched trials and eligibility assessments.

The `evaluate_eligibility` tool is intentionally simple — it passes the raw criteria back to Claude as a tool result, letting Claude do the reasoning rather than implementing separate NLP logic.

## ISRCTN API

No authentication needed. Docs: https://www.isrctn.com/api/query
