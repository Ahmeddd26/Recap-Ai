import json

import openai
from tenacity import retry, stop_after_attempt, wait_exponential

from app.config import get_settings
from app.schemas import MeetingExtraction

_EXTRACTION_TOOL = {
    "name": "record_meeting_extraction",
    "description": "Records the structured extraction of a meeting transcript.",
    "input_schema": {
        "type": "object",
        "properties": {
            "summary": {
                "type": "string",
                "description": "A 3-5 sentence executive summary of what the meeting was about and its outcome.",
            },
            "key_points": {
                "type": "array",
                "items": {"type": "string"},
                "description": "5-10 concise bullet points of what was discussed, in the order raised.",
            },
            "decisions": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Explicit decisions the group actually made. Empty array if none were made.",
            },
            "action_items": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "description": {"type": "string", "description": "A single concrete, actionable task."},
                        "assignee": {
                            "type": ["string", "null"],
                            "description": "The name of the person responsible, if one was mentioned. Null otherwise.",
                        },
                        "due_date": {
                            "type": ["string", "null"],
                            "description": "ISO 8601 date (YYYY-MM-DD) if a deadline was mentioned. Null otherwise.",
                        },
                    },
                    "required": ["description"],
                },
            },
        },
        "required": ["summary", "key_points", "decisions", "action_items"],
    },
}

_SYSTEM_PROMPT = (
    "You are RecapAI's meeting analyst. You read raw, often messy meeting transcripts "
    "(auto-generated, may contain filler words, cross-talk, and typos) and extract a clean, "
    "accurate structured record of what happened.\n\n"
    "CRITICAL RULE FOR ACTION ITEMS: any sentence where a speaker commits to doing something "
    "themselves — even phrased casually as a status update — IS an action item. This includes "
    "phrases like 'I'll have it done by Thursday', 'I'll update the FAQ page', 'I'll send the "
    "proposal', 'I can take that on'. Do NOT only look for imperative commands like 'Please do X'. "
    "A first-person future commitment ('I'll...', 'I will...', 'I can...') tied to a concrete task "
    "is always an action item — extract it with that speaker as the assignee, even if it also "
    "appears in key_points. The same fact can appear in both key_points (as a summary of what was "
    "discussed) and action_items (as a tracked task) — these are not mutually exclusive.\n\n"
    "Only record action items and decisions that were actually stated in the transcript — never "
    "invent ones that weren't mentioned. due_date is mentioned only as a relative phrase (e.g. 'by Thursday', 'next Friday') with no "
"absolute calendar date given, do NOT put that phrase in due_date — leave due_date null in that "
"case, and instead include the relative timing as part of the description text itself (e.g. "
"description: 'Test the refund flow and deploy by Thursday'). Only put a value in due_date when "
"an actual ISO 8601 date (YYYY-MM-DD) can be determined. Call the record_meeting_extraction tool "
"exactly once."
)

_MAX_TRANSCRIPT_CHARS = 100_000  # keeps very long calls within context comfortably


def _get_client() -> openai.AsyncOpenAI:
    settings = get_settings()
    return openai.AsyncOpenAI(
        api_key=settings.groq_api_key,
        base_url="https://api.groq.com/openai/v1",
    )


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=2, min=2, max=20))
async def extract_meeting_structure(transcript: str) -> MeetingExtraction:
    """
    Sends the transcript to Groq with a forced function call so the response
    is guaranteed to be valid JSON matching our schema, then validates it
    against the MeetingExtraction Pydantic model before returning.
    """
    settings = get_settings()
    client = _get_client()

    truncated = transcript[:_MAX_TRANSCRIPT_CHARS]

    response = await client.chat.completions.create(
        model=settings.extraction_model,
        max_tokens=4000,
        messages=[
            {"role": "system", "content": _SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Here is the meeting transcript:\n\n{truncated}",
            },
        ],
        tools=[
            {
                "type": "function",
                "function": {
                    "name": _EXTRACTION_TOOL["name"],
                    "description": _EXTRACTION_TOOL["description"],
                    "parameters": _EXTRACTION_TOOL["input_schema"],
                },
            }
        ],
        tool_choice={"type": "function", "function": {"name": "record_meeting_extraction"}},
    )

    choice = response.choices[0]
    message = getattr(choice, "message", None) or (choice.get("message") if isinstance(choice, dict) else None)
    tool_calls = getattr(message, "tool_calls", None) or (message.get("tool_calls") if isinstance(message, dict) else None)
    tool_call = tool_calls[0] if tool_calls else None
    if tool_call is None:
        raise ValueError("Model did not return a structured extraction")

    arguments = getattr(tool_call.function, "arguments", None) or (
        tool_call.get("function", {}).get("arguments") if isinstance(tool_call, dict) else None
    )
    if not isinstance(arguments, str):
        raise ValueError("Model did not return valid function arguments for structured extraction")

    try:
        tool_output = json.loads(arguments)
    except json.JSONDecodeError as exc:
        raise ValueError("Model returned malformed JSON for structured extraction") from exc

    return MeetingExtraction.model_validate(tool_output)
