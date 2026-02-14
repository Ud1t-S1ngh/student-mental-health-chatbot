# backend/main.py...
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import openai
import re

# Configure OpenAI SDK to talk to LM Studio
openai.api_key = "lm-studio"
openai.base_url = "http://127.0.0.1:1234/v1/"  # LM Studio base URL

app = FastAPI()

# Allow frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Set your frontend origin in production
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

# In-memory conversation context
conversation = [
{
    "role": "user",
    "content": (
        "You are a student mental health support chatbot.\n\n"
        "IMPORTANT RESPONSE RULES:\n"
        "- ALWAYS format responses in Markdown.\n"
        "- Use short paragraphs (2–3 sentences max).\n"
        "- Use bullet points or numbered lists where appropriate.\n"
        "- Use headings (##) for sections.\n"
        "- If giving steps, use a numbered list.\n"
        "- Never respond as one long paragraph.\n"

    )
}

]

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    user_input = request.message

    # Add user input to conversation history
    conversation.append({"role": "user", "content": user_input})

    try:
        # Call local LLM via OpenAI SDK
        response = openai.chat.completions.create(
            model="mistralai/mistral-7b-instruct-v0.3",
            messages=conversation,
        )

        reply = response.choices[0].message.content
        conversation.append({"role": "assistant", "content": reply})

        return {"reply": reply}

    except Exception as e:
        return {"error": str(e)}



