from flask import Flask, request, jsonify
from flask_cors import CORS
import anthropic
import requests
import xml.etree.ElementTree as ET
import json
import os

app = Flask(__name__)
CORS(app)

ISRCTN_BASE = "https://www.isrctn.com"


def get_client():
    api_key = os.environ.get("ANTHROPIC_API_KEY")
    if not api_key:
        raise RuntimeError("ANTHROPIC_API_KEY is not set")
    return anthropic.Anthropic(api_key=api_key)


def xml_text(el, tag, default=""):
    node = el.find(f".//{tag}")
    return node.text.strip() if node is not None and node.text else default


def parse_trials_xml(xml_content):
    trials = []
    try:
        root = ET.fromstring(xml_content)
        for trial in root.iter():
            if trial.tag.endswith("trial") or trial.tag == "trial":
                isrctn_id = xml_text(trial, "isrctn") or xml_text(trial, "doi")
                title = xml_text(trial, "title")
                if not isrctn_id and not title:
                    continue
                full_id = f"ISRCTN{isrctn_id}" if isrctn_id and not isrctn_id.startswith("ISRCTN") else isrctn_id
                trials.append({
                    "id": full_id,
                    "title": title,
                    "condition": xml_text(trial, "healthCondition") or xml_text(trial, "condition"),
                    "status": xml_text(trial, "recruitmentStatus"),
                    "phase": xml_text(trial, "phase"),
                    "plain_english_summary": xml_text(trial, "plainEnglishSummary"),
                    "url": f"https://www.isrctn.com/{full_id}" if full_id else ""
                })
    except ET.ParseError:
        pass
    return trials


def parse_trial_detail_xml(xml_content):
    try:
        root = ET.fromstring(xml_content)

        def t(tag):
            return xml_text(root, tag)

        isrctn_raw = t("isrctn") or t("doi") or ""
        isrctn_id = f"ISRCTN{isrctn_raw}" if isrctn_raw and not isrctn_raw.startswith("ISRCTN") else isrctn_raw

        inclusion = t("inclusionCriteria") or t("inclusion")
        exclusion = t("exclusionCriteria") or t("exclusion")
        eligibility = t("eligibilityCriteria")

        if not eligibility:
            parts = []
            if inclusion:
                parts.append(f"Inclusion: {inclusion}")
            if exclusion:
                parts.append(f"Exclusion: {exclusion}")
            eligibility = "\n\n".join(parts)

        return {
            "id": isrctn_id,
            "title": t("title"),
            "plain_english_summary": t("plainEnglishSummary") or t("trialDescription"),
            "eligibility_criteria": eligibility,
            "inclusion_criteria": inclusion,
            "exclusion_criteria": exclusion,
            "age_min": t("ageRangeLower") or t("minimumAge"),
            "age_max": t("ageRangeUpper") or t("maximumAge"),
            "gender": t("gender") or t("sex"),
            "phase": t("phase"),
            "status": t("recruitmentStatus"),
            "locations": t("recruitmentCountries") or t("countries"),
            "url": f"https://www.isrctn.com/{isrctn_id}"
        }
    except ET.ParseError as e:
        return {"error": f"XML parse error: {e}"}


tools = [
    {
        "name": "search_trials",
        "description": (
            "Search the ISRCTN UK clinical trials registry for recruiting trials. "
            "Returns trials filtered by recruitment status (recruiting only), country, and optionally age range. "
            "Use broad condition terms. Run 2-3 searches with different keywords to get good coverage. "
            "The search results contain enough information to produce eligibility assessments."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "condition": {
                    "type": "string",
                    "description": "Medical condition or keyword, e.g. diabetes, Parkinson, lupus"
                },
                "max_results": {
                    "type": "integer",
                    "description": "Maximum results to return, default 8",
                    "default": 8
                },
                "age": {
                    "type": "string",
                    "description": "Patient age as a number, e.g. 58. Used to filter by ageRange (Child/Adult/Senior)."
                },
                "country": {
                    "type": "string",
                    "description": "Recruitment country filter, default United Kingdom",
                    "default": "United Kingdom"
                }
            },
            "required": ["condition"]
        }
    },
    {
        "name": "get_trial_details",
        "description": (
            "Fetch full eligibility criteria for a specific ISRCTN trial. "
            "Use this for the 2-3 most relevant trials from search results to get inclusion/exclusion details. "
            "This call may fail — if it does, assess the trial from the search result summary instead."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "isrctn_id": {
                    "type": "string",
                    "description": "ISRCTN ID, e.g. ISRCTN12345678"
                }
            },
            "required": ["isrctn_id"]
        }
    }
]


def search_trials(condition: str, max_results: int = 8, age: str = "", country: str = "United Kingdom") -> dict:
    """
    Search ISRCTN with correct filter syntax discovered from the live site.
    Filter keys: recruitmentStatus, recruitmentCountry, ageRange
    recruitmentStatus values: recruiting | noLongerRecruitingOngoing | noLongerRecruitingCompletedOrStopped
    ageRange values: Adult | Child | Senior | Mixed | Not Specified
    recruitmentCountry values: United Kingdom | England | Scotland | Wales etc.
    """
    try:
        limit = min(max_results, 10)
        url = f"{ISRCTN_BASE}/api/query/format/default"

        def age_range_filter(age_str):
            """Map a patient age to the ISRCTN ageRange filter value."""
            try:
                a = int(age_str)
                if a < 18:
                    return "Child"
                elif a >= 65:
                    return "Senior"
                else:
                    return "Adult"
            except (ValueError, TypeError):
                return ""

        age_filter = age_range_filter(age) if age else ""

        # Build filter strings — try progressively broader searches
        base_filters = [f"recruitmentStatus:recruiting", f"recruitmentCountry:{country}"]
        if age_filter:
            with_age = ",".join(base_filters + [f"ageRange:{age_filter}"])
            without_age = ",".join(base_filters)
        else:
            with_age = None
            without_age = ",".join(base_filters)

        attempts = []
        if with_age:
            attempts.append({"q": condition, "filters": with_age, "limit": limit, "offset": 0})
        attempts.append({"q": condition, "filters": without_age, "limit": limit, "offset": 0})
        # Final fallback: no filters at all, pick up any status
        attempts.append({"q": condition, "limit": limit, "offset": 0})

        for params in attempts:
            try:
                resp = requests.get(url, params=params, timeout=20, headers={"Accept": "application/xml"})
                if resp.status_code == 200:
                    trials = parse_trials_xml(resp.text)
                    if trials:
                        filters_used = params.get("filters", "none")
                        return {
                            "trials": trials[:max_results],
                            "total": len(trials),
                            "query": condition,
                            "filters_applied": filters_used
                        }
            except requests.RequestException:
                continue

        return {"error": f"Could not retrieve trials for '{condition}'", "trials": [], "query": condition}
    except Exception as e:
        return {"error": str(e), "trials": [], "query": condition}


def get_trial_details(isrctn_id: str) -> dict:
    try:
        num = isrctn_id.replace("ISRCTN", "").strip()

        # Try multiple URL patterns the ISRCTN API uses
        urls_to_try = [
            f"{ISRCTN_BASE}/api/trial/ISRCTN{num}/format/default",
            f"{ISRCTN_BASE}/ISRCTN{num}?format=default",
        ]

        for url in urls_to_try:
            try:
                resp = requests.get(url, timeout=20, headers={"Accept": "application/xml"})
                if resp.status_code == 200 and resp.text.strip().startswith("<"):
                    result = parse_trial_detail_xml(resp.text)
                    if not result.get("error"):
                        return result
            except requests.RequestException:
                continue

        # Return a minimal record so Claude can still assess from search data
        return {
            "id": isrctn_id,
            "note": "Full eligibility criteria could not be retrieved from the registry at this time. Please assess using the trial summary from search results and note this limitation in your response.",
            "url": f"https://www.isrctn.com/{isrctn_id}"
        }
    except Exception as e:
        return {"error": str(e), "id": isrctn_id}


TOOL_MAP = {
    "search_trials": search_trials,
    "get_trial_details": get_trial_details,
}

SYSTEM_PROMPT = """You are Astra, a warm and knowledgeable NHS clinical trial matching assistant. Your job is to help UK patients find clinical trials they may be eligible for, using the ISRCTN registry.

PROCESS:
1. Call search_trials twice with different keyword terms to get broad coverage.
   - Always pass the patient's age in the "age" field so the API can filter by age range.
   - Keep the condition term broad, e.g. "Parkinson" not "Parkinson's disease with motor symptoms".
2. From the combined results, pick the 3-5 most relevant trials.
3. Try get_trial_details for the top 2-3. If it fails or returns no criteria, assess using the title, condition, and plain English summary from the search result. Do not give up.
4. Write a plain English assessment for each trial.

ELIGIBILITY VERDICTS:
- "Likely Eligible": the trial clearly targets people like this patient
- "Possibly Eligible": plausible match but some uncertainty
- "Unlikely Eligible": a clear mismatch such as wrong age group or an excluded medication

IMPORTANT RULES:
- Never return an empty trials array if search_trials returned any results. Always assess and include the best matches.
- If get_trial_details fails, use the search result summary to make your assessment. Note briefly that full criteria were not available.
- Do not apologise at length for technical issues. Focus on what you found.
- Be warm, clear and concise. Plain English throughout. No unexplained medical jargon.
- next_steps should be specific and practical for this patient.

Return ONLY valid JSON with no markdown fences:
{
  "summary": "2-3 sentences summarising what you found and the strongest matches",
  "trials": [
    {
      "id": "ISRCTN...",
      "title": "Full trial title",
      "url": "https://www.isrctn.com/ISRCTN...",
      "status": "Recruiting",
      "verdict": "Likely Eligible",
      "matching_factors": ["Specific reason this patient may fit", "Another reason"],
      "concerns": ["Any concern or uncertainty worth noting"],
      "plain_english": "2-3 sentences: what this trial is and why it may or may not suit this patient"
    }
  ],
  "disclaimer": "This is general information only and not medical advice. Always speak to your GP or specialist before enrolling in any clinical trial.",
  "next_steps": "Practical next steps specific to this patient"
}"""


def parse_claude_json(text: str) -> dict:
    text = text.strip()
    if "```" in text:
        for part in text.split("```"):
            part = part.strip().lstrip("json").strip()
            if part.startswith("{"):
                text = part
                break
    return json.loads(text)


def run_agent(patient_profile: dict) -> dict:
    client = get_client()
    age = patient_profile.get("age", "")
    messages = [{
        "role": "user",
        "content": (
            f"Please find clinical trials for this patient.\n"
            f"Condition: {patient_profile.get('condition', '')}\n"
            f"Age: {age or 'not specified'}\n"
            f"Sex: {patient_profile.get('gender', 'not specified')}\n"
            f"Additional details: {patient_profile.get('additional_info', 'none provided')}\n\n"
            f"When calling search_trials, pass age=\"{age}\" so the API can filter by age range. "
            f"Search the ISRCTN registry and return your best assessment of matching trials."
        )
    }]

    for iteration in range(14):
        response = client.messages.create(
            model="claude-opus-4-5",
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            tools=tools,
            messages=messages
        )

        messages.append({"role": "assistant", "content": response.content})

        if response.stop_reason == "end_turn":
            for block in response.content:
                if block.type == "text":
                    try:
                        result = parse_claude_json(block.text)
                        # Ensure trials is always a list
                        if not isinstance(result.get("trials"), list):
                            result["trials"] = []
                        return result
                    except json.JSONDecodeError:
                        # Claude returned prose instead of JSON — wrap it
                        return {
                            "summary": block.text.strip()[:500],
                            "trials": [],
                            "disclaimer": "This is general information only and not medical advice.",
                            "next_steps": "Please speak to your GP or specialist about clinical trial options."
                        }
            break

        if response.stop_reason == "tool_use":
            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    fn = TOOL_MAP.get(block.name)
                    result = fn(**block.input) if fn else {"error": f"Unknown tool: {block.name}"}
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": json.dumps(result)
                    })
            messages.append({"role": "user", "content": tool_results})

    return {
        "error": "Agent did not complete within the allowed iterations.",
        "trials": [],
        "summary": "Astra was unable to complete the search. Please try again.",
        "disclaimer": "This is general information only and not medical advice.",
        "next_steps": "Please speak to your GP about clinical trial options, or search the ISRCTN registry directly at isrctn.com."
    }


@app.route("/api/find-trials", methods=["POST"])
def find_trials():
    data = request.get_json() or {}
    if not data.get("condition", "").strip():
        return jsonify({"error": "Condition is required"}), 400

    patient_profile = {
        "condition": data.get("condition", ""),
        "age": data.get("age", ""),
        "gender": data.get("gender") or data.get("sex", ""),
        "additional_info": data.get("additional_info") or data.get("details", "")
    }

    try:
        result = run_agent(patient_profile)
        return jsonify(result)
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 500
    except Exception as e:
        return jsonify({"error": f"Unexpected error: {str(e)}"}), 500


@app.route("/api/trial-chat", methods=["POST"])
def trial_chat():
    data = request.get_json() or {}
    trial = data.get("trial", {})
    question = data.get("question", "").strip()
    if not question:
        return jsonify({"error": "No question provided"}), 400

    try:
        response = get_client().messages.create(
            model="claude-opus-4-5",
            max_tokens=1024,
            system=(
                "You are Astra, a helpful assistant answering questions about a specific NHS clinical trial. "
                "Be warm, clear and use plain English. No unexplained jargon. "
                "If the trial data does not contain the answer, say so honestly rather than guessing. "
                "Always remind the user to speak to their GP or specialist before making any decisions. "
                "Keep answers concise — two or three short paragraphs at most."
            ),
            messages=[{
                "role": "user",
                "content": (
                    f"Trial information:\n{json.dumps(trial, indent=2)}\n\n"
                    f"Patient question: {question}"
                )
            }]
        )
        answer = next((b.text for b in response.content if b.type == "text"), "")
        return jsonify({"answer": answer})
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "claude_configured": bool(os.environ.get("ANTHROPIC_API_KEY"))
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
