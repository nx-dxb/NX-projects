"""Claude Sonnet 4.5 wrapper for description polishing."""
import os
from emergentintegrations.llm.chat import LlmChat, UserMessage

TONE_PROMPTS = {
    "refined": "Refined and editorial — calm, confident, understated luxury. Think Aesop or Kinfolk.",
    "warm": "Warm and inviting — emphasise comfort, family, the feeling of home.",
    "modern": "Modern and crisp — clean sentences, contemporary urban living.",
    "investment": "Investment-grade — emphasise location strength, appreciation, ROI signals (without making promises).",
    "heritage": "Heritage and timeless — emphasise craftsmanship, character, lasting value.",
}


async def polish_description(
    text: str,
    tone: str = "refined",
    property_name: str = "",
    locality: str = "",
) -> str:
    """Polish a broker's raw property description using Claude Sonnet 4.5."""
    api_key = os.environ["EMERGENT_LLM_KEY"]
    tone_guide = TONE_PROMPTS.get(tone, TONE_PROMPTS["refined"])

    system = f"""You are a senior real estate copywriter polishing property descriptions for an Indian broker's premium PDF brochure.

TONE: {tone_guide}

RULES:
- Output 2 to 3 short paragraphs (90-160 words total).
- Indian context: use ₹, Lakh/Crore in long form, Indian locality names as given.
- No emojis, no exclamation marks, no superlatives like "stunning" / "luxurious" / "dream home".
- Do not invent facts. Only polish what's provided.
- Do not include the property name as a heading; integrate naturally.
- End with one quiet, confident sentence — no salesy CTAs.
- Plain prose only. No bullet points, no markdown, no headings."""

    context = []
    if property_name:
        context.append(f"Property: {property_name}")
    if locality:
        context.append(f"Locality: {locality}")
    context_str = "\n".join(context)
    user_text = (
        f"{context_str}\n\nRaw description from broker:\n{text}\n\nPolish it."
        if context_str
        else f"Raw description from broker:\n{text}\n\nPolish it."
    )

    chat = LlmChat(
        api_key=api_key,
        session_id=f"polish-{os.urandom(4).hex()}",
        system_message=system,
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")

    response = await chat.send_message(UserMessage(text=user_text))
    return response.strip() if isinstance(response, str) else str(response).strip()
