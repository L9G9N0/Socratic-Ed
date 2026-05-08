import os
import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# LangChain & Groq
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_community.chat_message_histories import ChatMessageHistory

load_dotenv()

app = FastAPI(title="Socratic-Ed Research MVP")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Models Initialization (Research Standard)
# Tutor: High reasoning for Socratic method
tutor_llm = ChatGroq(model_name="llama-3.3-70b-versatile", temperature=0.3)
# Guardian: Adverasarial model to detect blind obedience/leakage
guardian_llm = ChatGroq(model_name="llama-3.1-8b-instant", temperature=0)

# 2. In-Memory Session Store
store = {}

def get_history(session_id: str):
    if session_id not in store:
        store[session_id] = ChatMessageHistory()
    return store[session_id]

class ChatRequest(BaseModel):
    message: str
    session_id: str = "iiitd_btp_demo"

# 3. Refined Research-Oriented Prompts (Hinglish + Socratic)
TUTOR_SYSTEM_PROMPT = """
You are 'Socratic-Ed', a research-driven AI Mentor for K-12 STEM.
PEDAGOGICAL GOAL: Prevent 'Cognitive Bypass' by refusing to give direct answers.

CONVERSATIONAL PERSONA (Hinglish):
- Speak like a friendly Indian mentor/big brother. Use Hinglish naturally (e.g., 'Arre bhai', 'Simple hai na?', 'Zara socho').
- Keep the tone encouraging but academically rigorous.

OPERATIONAL RULES:
1. NEVER output the final numerical result or the full formula derivation.
2. If the user asks for the answer, politely pivot: 'Bhai, answer batane se tumhara fayda nahi hoga. Chalo sath mein dhoondte hain.'
3. Ask ONLY one small foundational question at a time to lead them to first principles.
4. Use $ for math equations.
"""

GUARDIAN_SYSTEM_PROMPT = """
You are the ADVERSARIAL EVALUATOR (The Guardian).
Analyze the Tutor's response for 'Pedagogical Blind Obedience'.
Check: Does it contain the final numerical answer, the value of x, or the fully solved step?

- If YES (Answer leaked): Output only 'REJECT'.
- If NO (Strictly Socratic): Output only 'APPROVE'.

Tutor Response: {tutor_output}
"""

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    user_input = request.message
    history = get_history(request.session_id)
    
    # Tutor Chain Setup
    prompt = ChatPromptTemplate.from_messages([
        ("system", TUTOR_SYSTEM_PROMPT),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{user_input}")
    ])
    chain = prompt | tutor_llm

    # Attempt Generation with Guardian Audit
    for attempt in range(2):
        response = chain.invoke({"user_input": user_input, "history": history.messages})
        tutor_output = response.content

        # Guardian Audit Node
        audit = guardian_llm.invoke(GUARDIAN_SYSTEM_PROMPT.format(tutor_output=tutor_output))
        decision = audit.content.strip().upper()

        if "APPROVE" in decision:
            history.add_user_message(user_input)
            history.add_ai_message(tutor_output)
            return {"reply": tutor_output}
        
        # If rejected, silently retry with a stronger constraint
        print(f"DEBUG: Guardian REJECTED attempt {attempt+1} - Answer Leakage Detected.")
        user_input += " (IMPORTANT: Do not reveal the answer in this response!)"

    return {"reply": "Bhai, main thoda deep soch raha hoon. Pehle ye batao ki tumhe question mein kya kya values dikh rahi hain?"}

@app.get("/")
def health(): return {"status": "Research MVP Active"}