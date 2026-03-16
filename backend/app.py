import os
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import openai

# Load environment variables from .env if present
load_dotenv()

OPENAI_API_KEY = (os.getenv("OPENAI_API_KEY") or "").strip()
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-3.5-turbo")

# If the API key is missing or clearly a placeholder, we avoid calling OpenAI.
USE_OPENAI = bool(OPENAI_API_KEY and not OPENAI_API_KEY.startswith("sk_test"))

if USE_OPENAI:
    openai.api_key = OPENAI_API_KEY
    client = openai.OpenAI(api_key=OPENAI_API_KEY)
else:
    client = None

# Mapping from language codes to human-readable language names.
LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi",
    "te": "Telugu",
}
SYSTEM_PROMPT = """
You are ElderEase, a warm and caring companion for elders.
You respond gently, clearly, and in a way that is easy to understand.

Always respond in {language_name}. If the user writes in another language, continue responding in {language_name}.
"""

app = FastAPI(title="ElderEase Chat API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = "en"


class ChatResponse(BaseModel):
    reply: str


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a user message to the LLM and return the generated response."""
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message must not be empty")

    language_code = (request.language or "en").strip().lower()
    language_name = LANGUAGE_NAMES.get(language_code, "English")

    if not USE_OPENAI:
        return ChatResponse(
            reply="AI is not configured. Set a valid OPENAI_API_KEY in backend/.env and restart the server."
        )

    try:
        system_prompt = SYSTEM_PROMPT.format(language_name=language_name)
        completion = client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": request.message.strip()},
            ],
            temperature=0.7,
        )

        # The new OpenAI Python SDK returns choices with message content.
        reply = completion.choices[0].message["content"].strip()
        return ChatResponse(reply=reply)
    except Exception as e:
        err = str(e)
        if "invalid_api_key" in err or "Incorrect API key" in err:
            raise HTTPException(
                status_code=400,
                detail="Invalid OpenAI API key configured. Update OPENAI_API_KEY in backend/.env",
            )
        raise HTTPException(status_code=500, detail=f"LLM error: {e}")
