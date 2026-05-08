# 🧠 Socratic-Ed: A First-Principles AI Mentor for K-12 STEM

![Next.js](https://img.shields.io/badge/Next.js-black?style=flat&logo=next.js)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi)
![LangGraph](https://img.shields.io/badge/LangGraph-AI-blue)
![Groq](https://img.shields.io/badge/Groq-Llama_3.3-orange)

## 📌 The Problem: "Cognitive Bypass" in AI Education
Current Generative AI models act as "homework solvers" for school students. When a student asks a math or physics question, the LLM blindly outputs the final numerical answer or a complete derivation. This creates a **Cognitive Bypass**, severely degrading the student's critical thinking, problem-solving skills, and concept retention. 

Additionally, standard LLMs converse in complex English, creating a massive language barrier for Tier-2/Tier-3 K-12 students in India.

## 🚀 The Solution
**Socratic-Ed** is an AI-assisted pedagogical framework that refuses to spoon-feed answers. It is engineered with a strict multi-agent architecture that forces a **Socratic Dialogue**. 

### ✨ Key Features
- **Intent Routing:** A lightweight classifier intercepts the prompt. If it detects a STEM homework problem, it locks the AI into a "Socratic State".
- **Strict Prompt-Chaining:** The system evaluates the student's current understanding and asks step-by-step guiding counter-questions, forcing the student to arrive at the 'Why' and 'How' from first principles.
- **Hinglish Persona:** The AI mentor communicates in natural, conversational "Hinglish" to maximize engagement and reduce the cognitive load of language translation for Indian students.
- **LLM-as-a-Judge Guardrail:** An output parser that intercepts and rejects any AI generation that accidentally leaks the final numerical solution.

## 🏗️ System Architecture
The backend is built as a State-Machine rather than a simple API wrapper:
1. **User Input** ➔ **Intent Classifier (LLM 1)**
2. If `STEM_Problem` ➔ **Socratic State Machine (LangGraph)**
   - State 1: Extract Concept
   - State 2: Guide towards variables
   - State 3: Guide towards formula
3. **Output Guardrail** ➔ Check for Answer Leakage ➔ **Deliver to Frontend**

## 💻 Tech Stack
- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend:** FastAPI (Python), LangGraph (State Management)
- **Inference:** Groq API (Llama-3-8B / Qwen) for ultra-low latency multi-turn dialogue.

## 🔬 Research & Evaluation
This project is part of a research study to quantitatively evaluate:
1. **Concept Retention:** Measuring learning outcomes using pre-tests and post-tests (Bloom's Taxonomy) comparing standard ChatGPT users vs. Socratic-Ed users.
2. **Engagement Depth:** Analyzing the number of conversational turns increased by the Hinglish persona.

## ⚙️ Local Setup
```bash
# Clone the repository
git clone [https://github.com/yourusername/Socratic-Ed.git](https://github.com/yourusername/Socratic-Ed.git)

# Start the Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

# Start the Frontend
cd frontend
npm install
npm run dev