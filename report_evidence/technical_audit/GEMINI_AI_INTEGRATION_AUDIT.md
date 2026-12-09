# EcoTwin AI — Google Gemini AI Integration Audit

**Integration Module:** `backend/app/services/gemini_service.py`  
**Primary Model:** Google Gemini 1.5 / 3.6 Flash (`gemini-3.6-flash`, fallback: `gemini-flash-latest`)  
**SDK:** `google.generativeai` (Configured via `settings.GEMINI_API_KEY`)  

---

## 1. Verified AI Functional Capabilities

The project implements **four dedicated Generative AI tasks** using carefully engineered, temperature-tuned prompts:

```
Google Gemini AI Engine (gemini_service.py)
├── 1. Dynamic Quiz Generation (temp=0.3)
│   └── 5 MCQs per topic, personalized to student's past mistakes & weak subtopics
├── 2. Universal Scenario Game Generation (temp=0.4)
│   └── Realistic environmental dilemma scenarios with 1 correct & 3 distractors
├── 3. Conversational AI Eco Mentor (temp=0.7)
│   └── Multi-turn pedagogical mentoring grounded in the student's Digital Twin state
└── 4. Lesson Content Summarization
    └── Automatic extraction of 4-6 concise study bullet points from lesson texts
```

---

## 2. Prompt Engineering & Response Validation

### A. Quiz Generation (`generate_quiz`)
- **Temperature:** `0.3` (Low randomness for scientific accuracy).
- **Format:** Strict JSON schema returning `[{question, options: [4], correct_option: 'A'|'B'|'C'|'D', explanation}]`.
- **Personalization:** Prompt explicitly injects `past_questions` to prevent duplicates and `weak_subtopics` identified from the student's twin.

### B. Universal Scenario Game Engine (`generate_scenario_questions`)
- **Temperature:** `0.4`.
- **Format:** Strict JSON array of dilemma questions covering campus, hostel, home, or community ecosystems.
- **Pedagogical Structure:** Exactly ONE option is the scientifically verified sustainable action; the other THREE represent common errors (greenwashing, burden-shifting, or ineffective half-measures) accompanied by deep explanatory feedback.

### C. AI Eco Mentor (`chat_mentor`)
- **Temperature:** `0.7` (Conversational warmth and encouragement).
- **Prompt Grounding:** Injects the student's actual `weak_topics` and `recent_activity` from the Digital Twin database record.
- **Output:** Conversational 2–3 paragraph guidance providing conceptual clarity and suggesting an immediate next platform action.

---

## 3. High-Availability Heuristic Fallback Bank

A critical strength of the EcoTwin AI backend is its **graceful offline degradation architecture**:
1. If the Gemini API key is missing, network access is disrupted, or API quotas are exhausted, the service **does not crash or throw unhandled exceptions**.
2. It automatically switches to an internal **Curated Heuristic Fallback Bank**:
   - `_get_fallback_quiz()`: Pre-compiled repository of vetted environmental MCQs across all 5 topics.
   - `SCENARIO_BANK`: A massive 141 KB offline dictionary (`backend/app/services/scenario_bank.py`) containing **170 pre-seeded dilemma scenarios**.
   - `_get_fallback_scenario()` & Offline Mentor Response generator.
3. Every API call is tracked via an in-memory counter (`API_USAGE_COUNTER`) to monitor daily consumption and prevent sudden service denial.
