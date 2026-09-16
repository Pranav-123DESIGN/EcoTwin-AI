# EcoTwin AI — Full-Stack Build Plan
### Agentic AI-Based Gamified Personalized Environmental Education Platform

**Purpose of this document:** This is a complete, self-contained engineering specification meant to be handed directly to an AI build agent (e.g., Antigravity) so it can generate the entire working application — frontend, backend, database, and AI integration — end to end, with no additional clarification needed. Every section contains concrete, implementable detail: schemas, endpoints, prompts, formulas, and file structures. Follow the phases in Section 12 in order.

---

## 1. Project Overview

**Name:** EcoTwin AI
**One-line pitch:** A web platform that gives every student a persistent "Environmental Digital Twin" and uses an Agentic AI Decision Engine to continuously personalize lessons, AI-generated quizzes, scenario-based games, and real-world sustainability activities — closing the loop between learning, assessment, and real-world action.

**Domain:** Agentic AI + Generative AI (Google Gemini) + EdTech + Environmental Sustainability.

**Why it's different from a normal LMS:** A traditional LMS serves static, identical content to every learner. EcoTwin AI instead runs a continuous **Observe → Analyze → Decide → Recommend → Evaluate → Learn** loop per student, updating a live "Digital Twin" profile that drives everything the student sees next.

**Topics covered (5 fixed topics — do not add more without redesigning the schema):**
1. Waste Management
2. Water Conservation
3. Energy Conservation
4. Climate Change
5. Biodiversity

**Users:** Student, Teacher. (No separate admin role required for MVP — teacher account can be seeded manually.)

---

## 2. Core Concept: The Agentic AI Decision Engine

This is the intellectual core of the product and must be built as an explicit, inspectable pipeline — not a single opaque LLM call. Implement it as a **6-stage pipeline function** that runs after every meaningful student interaction (lesson completed, quiz submitted, game finished, activity approved).

| Stage | What it does | Implementation |
|---|---|---|
| **1. Observe** | Collect the raw event (lesson completion, quiz attempt, game result, activity submission) | A `record_event()` function writes a row to an `events` / relevant table immediately on every student action |
| **2. Analyze** | Identify weak/strong topics and patterns from recent history | Python **Rule Engine** computes per-topic rolling accuracy, completion rate, and recency; flags any topic below a threshold (e.g., <50% mastery) as "weak" |
| **3. Decide (Update Twin)** | Update the Digital Twin's knowledge, engagement, and consistency parameters | Deterministic formulas (Section 4) recompute `knowledge_score`, `engagement_score`, `consistency_score` per topic and overall |
| **4. Recommend** | Decide the single best next action for the student | Rule Engine picks the weakest topic (or least-recently-practiced if all are strong) and chooses a next content type (lesson / game / quiz / activity) via a simple decision table (Section 4.3) |
| **5. Generate** | Produce the actual AI content for that recommendation | Call **Gemini 1.5 Flash API** with a structured prompt (Section 6) to generate the quiz / scenario / mentor response text |
| **6. Evaluate & Learn** | Store the outcome and feed it back into the loop | Store AI output + eventual student result; next cycle's Analyze stage uses this as new history |

**Design principle carried over from the spec:** keep AI **generative but not decision-making** — the Rule Engine (plain Python, deterministic, testable) always decides *what* happens next; Gemini is only used to *generate content* for a decision the Rule Engine already made. This keeps behavior predictable and demoable while still being genuinely "agentic" (autonomous, closed-loop, no manual teacher intervention required).

---

## 3. System Architecture

```
┌─────────────────────────── USERS LAYER ───────────────────────────┐
│  STUDENT (learn, play, quiz, submit activity, earn badges)         │
│  TEACHER (monitor, approve activities, view analytics)             │
└──────────────────────────────┬─────────────────────────────────────┘
                                │ HTTPS
┌───────────────────────────── FRONTEND ──────────────────────────────┐
│  React.js + Tailwind CSS (Vite)                                     │
│  Login/Register · Dashboard · Learning Modules · Games · AI Quiz ·  │
│  AI Mentor Chat · Challenges · Leaderboard · Profile ·               │
│  Teacher Analytics Dashboard                                        │
└──────────────────────────────┬───────────────────────────────────────┘
                                │ REST (JSON) + JWT Bearer
┌───────────────────────────── BACKEND ────────────────────────────────┐
│  FastAPI (Python)                                                    │
│  REST API layer │ JWT Auth │ Business logic & validation │           │
│  File handling (activity proof uploads) │ Notification service       │
│  ┌───────────────── Agentic AI Decision Engine ──────────────────┐  │
│  │ Observe → Analyze → Decide → Recommend → Generate → Learn      │  │
│  │ Rule Engine (Python, deterministic) + Gemini API (generative)  │  │
│  └──────────────────────────────────────────────────────────────┘  │
└───────────────┬───────────────────────────────┬─────────────────────┘
                 │                               │ external HTTPS
        ┌────────▼────────┐             ┌────────▼─────────┐
        │  MySQL Database  │             │  Gemini 1.5 Flash │
        │  (Digital Twin,  │             │  Quiz / Scenario /│
        │   modules, quiz, │             │  Mentor / Summary  │
        │   activities,    │             └───────────────────┘
        │   gamification)  │
        └───────────────────┘
```

**Deployment:** Frontend → Vercel. Backend → Railway. Database → Railway MySQL (or PlanetScale-compatible MySQL). Version control → GitHub.

---

## 4. Data Model & Core Formulas

### 4.1 Digital Twin fields (per student, per topic + aggregate)
- `interests` (selected at registration)
- `knowledge_score` (0–100, per topic, derived from quiz + lesson performance)
- `engagement_score` (0–100, derived from login frequency, lesson/game completion rate)
- `consistency_score` (0–100, derived from streaks / regularity of activity over time)
- `weak_topics[]`, `strong_topics[]`
- `eco_impact_score` (0–100, overall — see 4.2)
- `badges[]`, `level`, `points`

### 4.2 Eco Impact Score (core deliverable — implement exactly as specified)

```
Eco Impact Score = 0.30·K + 0.20·G + 0.20·C + 0.20·R + 0.10·S
```
Where (each normalized to 0–100 before weighting):
- **K** = Knowledge (avg. quiz/lesson mastery across topics)
- **G** = Game performance (avg. scenario-game score)
- **C** = Challenge completion (% of assigned challenges completed)
- **R** = Real-world activities (count/quality of teacher-approved activities, normalized)
- **S** = Consistency (regularity of engagement over time, e.g., streak-based)

Recompute this score every time any underlying component changes (i.e., on every Observe→Learn cycle) and persist it — do not compute on the fly on every page load only; store history for trend charts on the teacher dashboard.

### 4.3 Recommendation decision table (Rule Engine — deterministic, no LLM)

| Condition | Recommended next action |
|---|---|
| A topic's `knowledge_score` < 50 | Recommend that topic's lesson → then a beginner-difficulty quiz on it |
| Topic score 50–75 | Recommend the scenario game for that topic (intermediate difficulty) |
| Topic score > 75 | Recommend an advanced quiz + a real-world activity suggestion for that topic |
| No topic below 75 (all strong) | Recommend the least-recently-practiced topic to maintain consistency |
| `consistency_score` dropping (missed >3 days) | Prioritize a short "re-engagement" lesson/game regardless of topic score |

Example from spec: if a student's Biodiversity `knowledge_score` < 50 → auto-recommend Biodiversity lesson → "Explorer" scenario game → beginner quiz, with zero manual teacher intervention.

### 4.4 Gamification rules
- **Points:** awarded for lesson completion, quiz score, game score, and approved real-world activities (define fixed point values per action type, e.g., lesson=10, quiz correct answer=5, game completion=15, approved activity=25).
- **Badges:** rule-based, e.g., "Waste Warrior" (complete all Waste Management content), "5-Day Streak", "Quiz Master" (3 quizzes ≥ 90%), "Eco Activist" (5 approved real-world activities).
- **Levels:** derived from cumulative points via fixed thresholds (e.g., Level 1: 0–100, Level 2: 101–300, Level 3: 301–700, etc. — define at least 5 levels).
- **Leaderboard:** ranks students by points (class-wide and/or global), refreshed on every point-earning event.

---

## 5. Database Schema (MySQL)

Implement with SQLAlchemy models + Alembic migrations. Table names below; adapt casing to your ORM convention but keep relationships as specified.

```sql
-- USERS
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student','teacher') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- STUDENT PROFILE / DIGITAL TWIN
CREATE TABLE digital_twins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT UNIQUE NOT NULL REFERENCES users(id),
  interests JSON,                     -- selected topics/preferences at signup
  knowledge_json JSON,                -- {topic: score} per topic
  engagement_score FLOAT DEFAULT 0,
  consistency_score FLOAT DEFAULT 0,
  eco_impact_score FLOAT DEFAULT 0,
  weak_topics JSON,
  strong_topics JSON,
  points INT DEFAULT 0,
  level INT DEFAULT 1,
  last_active_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- TOPICS (seed with the fixed 5)
CREATE TABLE topics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL UNIQUE   -- Waste Management, Water Conservation, Energy Conservation, Climate Change, Biodiversity
);

-- LEARNING MODULES / LESSONS
CREATE TABLE modules (
  id INT PRIMARY KEY AUTO_INCREMENT,
  topic_id INT REFERENCES topics(id),
  title VARCHAR(200),
  content_text TEXT,
  media_url VARCHAR(255),             -- image/video
  ai_summary TEXT,                    -- Gemini-generated summary
  difficulty ENUM('beginner','intermediate','advanced'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE lesson_completions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  module_id INT REFERENCES modules(id),
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  pre_test_score FLOAT,
  post_test_score FLOAT
);

-- AI SCENARIO GAME ENGINE
CREATE TABLE games (
  id INT PRIMARY KEY AUTO_INCREMENT,
  topic_id INT REFERENCES topics(id),
  scenario_text TEXT,                 -- Gemini-generated scenario
  difficulty ENUM('beginner','intermediate','advanced'),
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE game_attempts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  game_id INT REFERENCES games(id),
  score FLOAT,
  choices_json JSON,
  attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI QUIZ GENERATOR
CREATE TABLE quiz_questions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  topic_id INT REFERENCES topics(id),
  question_text TEXT,
  options_json JSON,                  -- ["A...","B...","C...","D..."]
  correct_option CHAR(1),
  difficulty ENUM('beginner','intermediate','advanced'),
  generated_by ENUM('gemini') DEFAULT 'gemini',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quiz_attempts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  topic_id INT REFERENCES topics(id),
  question_ids JSON,
  answers_json JSON,
  score FLOAT,
  attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- REAL-WORLD ECO ACTIVITIES
CREATE TABLE real_activities (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  topic_id INT REFERENCES topics(id),
  description TEXT,
  proof_url VARCHAR(255),             -- uploaded image/doc
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  teacher_id INT REFERENCES users(id) NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP NULL
);

-- CHALLENGES (daily/weekly)
CREATE TABLE challenges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200),
  description TEXT,
  topic_id INT REFERENCES topics(id) NULL,
  frequency ENUM('daily','weekly'),
  points_reward INT,
  active_from DATE,
  active_to DATE
);

CREATE TABLE challenge_completions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  challenge_id INT REFERENCES challenges(id),
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- GAMIFICATION
CREATE TABLE badges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100),
  description TEXT,
  icon_url VARCHAR(255),
  rule_key VARCHAR(100)               -- internal key matched by the badge-rule evaluator
);

CREATE TABLE student_badges (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  badge_id INT REFERENCES badges(id),
  earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI RECOMMENDATIONS LOG (Agentic Engine output — auditability)
CREATE TABLE ai_recommendations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  topic_id INT REFERENCES topics(id),
  recommended_action VARCHAR(50),     -- 'lesson' | 'game' | 'quiz' | 'activity'
  reason_text TEXT,                   -- human-readable rule-engine justification
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  acted_on BOOLEAN DEFAULT FALSE
);

-- AI MENTOR CHAT LOG
CREATE TABLE mentor_chats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT REFERENCES users(id),
  message TEXT,
  response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Seed data required at startup: 5 rows in `topics`, at least 2–3 `modules` per topic, a starter set of `badges`, and one demo teacher account.

---

## 6. Gemini API Integration — Prompt Templates

Use **Google Gemini 1.5 Flash** via the official `google-generativeai` Python SDK. Centralize all prompt construction in a single `services/gemini_service.py` module with one function per use case, each returning **strict JSON** (instruct the model to output JSON only, then parse and validate before saving to DB — reject and retry once on malformed JSON).

**1. Quiz generation** — inputs: topic, difficulty, student's past wrong-answer topics.
> "Generate 5 multiple-choice questions on {topic} at {difficulty} level for a school/college student. Avoid repeating these previously-asked questions: {past_questions}. The student previously struggled with: {weak_subtopics}. Return strict JSON: a list of objects with fields question, options (array of 4), correct_option (A/B/C/D), explanation."

**2. Scenario game generation** — inputs: topic, difficulty.
> "Create one real-world decision scenario about {topic} for a student at {difficulty} level (e.g., managing hostel waste, water usage in a household). Provide a short scenario description and 3 possible choices, each with a consequence and a score (0-10) reflecting how sustainable that choice is. Return strict JSON: {scenario, choices: [{text, consequence, score}]}."

**3. AI Eco Mentor (conversational)** — inputs: student message, digital twin summary (weak topics, recent activity).
> "You are EcoTwin AI's mentor, a friendly guide for sustainability education. Student's current weak topics: {weak_topics}. Recent activity: {recent_summary}. Answer the student's question conversationally and, where relevant, suggest one specific next lesson, game, or activity from the platform. Student's message: {message}."

**4. Lesson summary generation** — inputs: raw lesson content.
> "Summarize this lesson content into 4-6 concise bullet points suitable for a student review: {content_text}."

**Reliability requirements:**
- Wrap every Gemini call with try/except and a timeout (e.g., 10s); on failure, serve a cached/fallback question bank so the UI never breaks.
- Cache/store all generated content in the DB (quiz_questions, games tables) so nothing is regenerated needlessly and so "non-repeating" can be enforced by excluding previously-served IDs per student.
- Track API usage/cost per day (simple counter) given the NFR about monitoring Gemini usage limits.

---

## 7. Functional Requirements → Implementation Mapping

| ID | Requirement | Backend piece | Frontend piece |
|---|---|---|---|
| FR1 | Registration, JWT login, interest selection, Digital Twin creation | `/auth/register`, `/auth/login`, `digital_twins` row created on signup | Register/Login pages, interest-picker onboarding screen |
| FR2 | Personalized lessons across 5 topics | `/modules`, `/modules/{id}/complete` | Learning Modules page |
| FR3 | Reusable AI scenario-game engine, all 5 topics | `/games/generate`, `/games/{id}/attempt` | Games page (single component parametrized by topic) |
| FR4 | Non-repeating AI quiz generation | `/quiz/generate`, `/quiz/{id}/submit` | AI Quiz page |
| FR5 | Real-world activity submission + teacher approval | `/activities` (POST w/ file upload), `/activities/{id}/review` | Activity submission form, Teacher approval queue |
| FR6 | Points, badges, levels | Gamification service, triggered post-event | Profile/Badges page |
| FR7 | Eco Impact Score | Scoring service (Section 4.2), recomputed each cycle | Score widget on Dashboard |
| FR8 | Teacher dashboard: progress, weak topics, approvals | `/teacher/dashboard`, `/teacher/students/{id}` | Teacher Analytics Dashboard (Chart.js) |
| FR9 | AI Eco Mentor chat | `/mentor/chat` | Chat widget |
| FR10 | Agentic engine auto-recommends next action after every interaction | Decision Engine pipeline triggered on every event-recording endpoint | "Recommended for you" card on Dashboard |

---

## 8. REST API Specification

Base URL: `/api/v1`. All endpoints except `/auth/*` require `Authorization: Bearer <JWT>`.

**Auth**
- `POST /auth/register` — {name, email, password, role, interests[]} → creates user (+ digital_twin if student)
- `POST /auth/login` — {email, password} → {access_token, role}
- `GET /auth/me` — current user profile

**Digital Twin / Dashboard**
- `GET /twin/me` — full digital twin (scores, weak/strong topics, eco impact score, level, points)
- `GET /twin/recommendation` — latest AI recommendation (triggers pipeline if stale)

**Learning Modules**
- `GET /modules?topic_id=` — list modules
- `GET /modules/{id}` — module detail + AI summary
- `POST /modules/{id}/complete` — {post_test_score} → triggers Decision Engine

**Scenario Games**
- `POST /games/generate` — {topic_id, difficulty} → Gemini-generated scenario (cached if available)
- `POST /games/{id}/attempt` — {choice_index} → score, triggers Decision Engine

**AI Quiz**
- `POST /quiz/generate` — {topic_id, difficulty} → 5 non-repeating questions
- `POST /quiz/{attempt_id}/submit` — {answers[]} → score, explanations, triggers Decision Engine

**Real-World Activities**
- `POST /activities` — multipart form {topic_id, description, proof_file} → status=pending
- `GET /activities/me` — student's own submissions
- `GET /teacher/activities?status=pending` — teacher review queue
- `PATCH /teacher/activities/{id}` — {status: approved|rejected} → triggers points award + Decision Engine

**Challenges & Gamification**
- `GET /challenges/active`
- `POST /challenges/{id}/complete`
- `GET /leaderboard?scope=class|global`
- `GET /badges/me`

**AI Mentor**
- `POST /mentor/chat` — {message} → {response}
- `GET /mentor/history`

**Teacher Dashboard**
- `GET /teacher/dashboard` — class-wide aggregates (avg eco impact, weak topics distribution, activity approval queue count)
- `GET /teacher/students/{id}` — individual student's full digital twin + history

---

## 9. Backend Project Structure (FastAPI)

```
backend/
├── app/
│   ├── main.py                      # FastAPI app, CORS, router includes
│   ├── config.py                    # env vars, settings (Pydantic BaseSettings)
│   ├── database.py                  # SQLAlchemy engine/session
│   ├── models/                      # SQLAlchemy models (one file per table group)
│   │   ├── user.py
│   │   ├── digital_twin.py
│   │   ├── learning.py              # topics, modules, lesson_completions
│   │   ├── games.py
│   │   ├── quiz.py
│   │   ├── activities.py
│   │   ├── challenges.py
│   │   └── gamification.py          # badges, student_badges, ai_recommendations
│   ├── schemas/                     # Pydantic request/response models (mirrors models/)
│   ├── routers/
│   │   ├── auth.py
│   │   ├── twin.py
│   │   ├── modules.py
│   │   ├── games.py
│   │   ├── quiz.py
│   │   ├── activities.py
│   │   ├── challenges.py
│   │   ├── gamification.py
│   │   ├── mentor.py
│   │   └── teacher.py
│   ├── services/
│   │   ├── auth_service.py          # password hashing, JWT create/verify
│   │   ├── gemini_service.py        # all Gemini calls + prompt templates (Section 6)
│   │   ├── rule_engine.py           # Analyze/Decide/Recommend logic (Section 4.3)
│   │   ├── scoring_service.py       # Eco Impact Score + knowledge/engagement/consistency (Section 4.2)
│   │   ├── gamification_service.py  # points, badge rule evaluation, levels
│   │   └── decision_engine.py       # orchestrates the full Observe→Learn pipeline (Section 2)
│   ├── core/
│   │   ├── security.py              # JWT dependency, get_current_user
│   │   └── file_storage.py          # activity proof upload handling
│   └── seed.py                      # seeds topics, sample modules, badges, demo teacher
├── alembic/                         # migrations
├── requirements.txt
├── .env.example
└── tests/
    ├── test_auth.py
    ├── test_decision_engine.py
    ├── test_scoring_service.py
    └── test_quiz.py
```

**requirements.txt (core):** `fastapi`, `uvicorn`, `sqlalchemy`, `pymysql`, `alembic`, `pydantic-settings`, `python-jose[cryptography]`, `passlib[bcrypt]`, `python-multipart`, `google-generativeai`, `pytest`, `httpx`.

---

## 10. Frontend Project Structure (React + Tailwind, Vite)

```
frontend/
├── src/
│   ├── main.jsx
│   ├── App.jsx                      # routes
│   ├── api/
│   │   ├── client.js                # axios instance, JWT interceptor
│   │   ├── auth.js, twin.js, modules.js, games.js, quiz.js,
│   │   │   activities.js, challenges.js, mentor.js, teacher.js
│   ├── context/
│   │   └── AuthContext.jsx          # user/session state, protected routes
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx / OnboardingInterestsPage.jsx
│   │   ├── DashboardPage.jsx        # Eco Impact Score, recommendation card, streak
│   │   ├── LearningModulesPage.jsx
│   │   ├── GamesPage.jsx            # single reusable scenario-game component
│   │   ├── QuizPage.jsx
│   │   ├── ActivitiesPage.jsx       # submit + view own activities
│   │   ├── ChallengesPage.jsx
│   │   ├── LeaderboardPage.jsx
│   │   ├── ProfilePage.jsx          # badges, level, points
│   │   ├── MentorChatPage.jsx
│   │   └── teacher/
│   │       ├── TeacherDashboardPage.jsx   # Chart.js: class trends, weak-topic heatmap
│   │       └── ActivityReviewPage.jsx     # approve/reject queue
│   ├── components/
│   │   ├── layout/ (Navbar, Sidebar, ProtectedRoute)
│   │   ├── ecoScore/EcoImpactGauge.jsx
│   │   ├── recommendation/RecommendationCard.jsx
│   │   ├── quiz/QuizCard.jsx
│   │   ├── game/ScenarioGameCard.jsx
│   │   ├── gamification/BadgeGrid.jsx, LevelProgressBar.jsx
│   │   └── charts/ (wrappers around Chart.js: LineChart, BarChart, RadarChart)
│   └── styles/ (tailwind.css)
├── tailwind.config.js
├── vite.config.js
└── package.json
```

**Routing note:** wrap student routes and teacher routes in separate `ProtectedRoute` guards keyed on `role` from JWT claims.

---

## 11. Non-Functional Requirement Implementation Notes

| NFR | How to satisfy it |
|---|---|
| Usability | Tailwind component library kept consistent; mobile-first layout; large tap targets for game/quiz UI |
| Performance | Gemini calls capped at 10s timeout with fallback content; cache generated quiz/game content in DB |
| Scalability | New topic = new `topics` row + modules, no code changes to game/quiz engines (they're topic-parametrized) |
| Security | bcrypt password hashing, JWT with expiry + refresh, input validation via Pydantic, file-type/size validation on activity proof uploads |
| Reliability | All twin/score updates wrapped in DB transactions; idempotent event recording |
| Maintainability | Strict separation: routers (HTTP) → services (business logic) → models (data) — no business logic in route handlers |
| Portability | Responsive Tailwind layout tested at 375px, 768px, 1280px breakpoints |

---

## 12. Build Phases (execute in this order)

**Phase 0 — Scaffolding**
1. Initialize `backend/` (FastAPI + SQLAlchemy + Alembic) and `frontend/` (Vite + React + Tailwind) as two folders in one monorepo.
2. Set up `.env` files (DB connection string, `JWT_SECRET`, `GEMINI_API_KEY`).
3. Create MySQL database, run initial Alembic migration from Section 5 schema.
4. Run `seed.py` (5 topics, sample modules, badges, demo teacher).

**Phase 1 — Auth & Digital Twin foundation**
5. Implement `/auth/register`, `/auth/login`, JWT middleware, `get_current_user` dependency.
6. On student registration: create `digital_twins` row with default scores and chosen `interests`.
7. Frontend: Login, Register, Onboarding (interest picker) pages wired to real API.
8. Build `AuthContext` + `ProtectedRoute` + role-based routing.

**Phase 2 — Learning Modules (Module 2)**
9. Seed & serve modules per topic; `/modules/{id}/complete` records `lesson_completions` and calls `scoring_service` to bump `knowledge_score`.
10. Frontend Learning Modules page with topic filter and completion tracking.

**Phase 3 — Rule Engine + Decision Engine skeleton (core of the project — build early, iterate later)**
11. Implement `rule_engine.py` fully per Section 4.3 decision table with unit tests.
12. Implement `scoring_service.py` (knowledge/engagement/consistency/Eco Impact Score) with unit tests validating the exact weighted formula.
13. Implement `decision_engine.py` orchestrator that: records event → calls rule engine → updates twin → writes an `ai_recommendations` row.
14. Wire `/twin/recommendation` and a "Recommended for you" dashboard card.

**Phase 4 — Gemini integration (Module 3 & 4)**
15. Implement `gemini_service.py` with the 4 prompt templates (Section 6), strict-JSON parsing, retry-on-malformed-JSON, and fallback content.
16. Build AI Quiz Generator end-to-end: generate → store → attempt → score → feed into Decision Engine.
17. Build the single reusable Scenario Game Engine end-to-end (topic-parametrized, not one game per topic).
18. Frontend Quiz and Games pages.

**Phase 5 — Real-world activities & Teacher approval (Module 5)**
19. Implement activity submission with file upload (`core/file_storage.py`), status workflow, and teacher review endpoints.
20. On approval: award points, update `R` component of Eco Impact Score, trigger Decision Engine.
21. Frontend: student submission form + status view; teacher approval queue.

**Phase 6 — Gamification (points/badges/levels/leaderboard/challenges)**
22. Implement `gamification_service.py`: point-award rules, badge rule evaluator (run after every point-earning event), level thresholds.
23. Implement Challenges CRUD + completion tracking.
24. Implement Leaderboard endpoint (class + global) with caching if needed.
25. Frontend: Profile/Badges, Leaderboard, Challenges pages.

**Phase 7 — AI Eco Mentor (FR9)**
26. Implement `/mentor/chat` using the mentor prompt template, passing in current twin's weak topics + recent activity summary as context.
27. Frontend chat widget with conversation history.

**Phase 8 — Teacher Analytics Dashboard (Module 6)**
28. Implement `/teacher/dashboard` (class-wide aggregates: avg Eco Impact Score, weak-topic distribution, pending approvals count) and `/teacher/students/{id}` (individual drill-down).
29. Frontend dashboard using Chart.js: line chart (Eco Impact trend), bar chart (weak topics across class), table (pending activity approvals with inline approve/reject).

**Phase 9 — Hardening & polish**
30. Add rate limiting / usage counting around Gemini calls.
31. Add loading/error states across all frontend API calls.
32. Cross-browser/responsive QA at the three breakpoints from Section 11.
33. Write/finish backend unit tests for decision engine, scoring, and auth (Section 9 `tests/`).

**Phase 10 — Deployment**
34. Deploy backend to Railway (with MySQL addon or external MySQL), set env vars.
35. Deploy frontend to Vercel, point API base URL at the Railway backend, configure CORS on backend for the Vercel domain.
36. Smoke-test the full Observe→Learn loop in production with a real student account.

---

## 13. Acceptance Criteria (Definition of Done)

The build is complete when all of the following are true end-to-end in the deployed app:
- A new student can register, pick interests, and immediately see a Digital Twin with baseline scores.
- Completing a lesson, quiz, or game visibly updates the student's Eco Impact Score and produces a new "Recommended for you" suggestion without any manual/teacher action (FR10).
- Two consecutive quiz generations for the same student/topic never return an identical question set.
- A submitted real-world activity appears in the teacher's approval queue; approving it awards points and updates the student's `R` component and Eco Impact Score.
- The teacher dashboard shows class-wide weak-topic distribution and Eco Impact Score trend using real data, not placeholders.
- The AI Eco Mentor chat responds with context that reflects the student's actual current weak topics.
- Badges/levels/leaderboard update correctly after point-earning events.
- The app is usable on both a 375px mobile viewport and a standard desktop viewport.

---

## 14. Known Constraints to Respect (from the original spec — do not "improve" past these)

- Exactly **5 topics**, **6 modules** — do not sprawl scope.
- Real-world activity verification is **teacher-approval only** — do not build automated AI proof verification.
- The scenario-game engine must be **one reusable engine**, not five separate per-topic games.
- Gemini is generative-only; all *decisions* about what to show next come from the deterministic Rule Engine.
- Track and cap Gemini API usage — do not assume unlimited calls.
