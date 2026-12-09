# EcoTwin AI — Backend Technical Audit

**Target Architecture:** Layered RESTful Micro-framework (FastAPI)  
**Language / Runtime:** Python 3.12 (Virtual Environment: `backend/venv`)  
**ORM / Database Access:** SQLAlchemy 2.0  
**API Documentation:** OpenAPI 3.1 & Swagger UI at `http://localhost:8000/docs`  
**Base Directory:** `D:\FINAL YEAR PROJECT\backend\app`  

---

## 1. Backend Layered Architecture

```
backend/app/
├── main.py                     # App factory, CORS middleware, static mount (/uploads), startup events
├── config.py                   # Pydantic BaseSettings, environment variables, JWT secret, Gemini key
├── database.py                 # Engine initialization (MySQL with automatic SQLite fallback), get_db session
├── seed.py                     # Idempotent database seeder (topics, modules, badges, challenges, demo accounts)
├── core/
│   ├── security.py             # bcrypt hashing, JWT token creation, OAuth2 scheme, RBAC dependencies
│   └── file_storage.py         # Multipart file upload handler for activity proof images
├── models/                     # SQLAlchemy Declarative Models (16 database tables)
├── schemas/
│   └── all_schemas.py          # Pydantic v2 validation schemas for request and response serialization
├── services/
│   ├── scoring_service.py      # Mathematical Eco Impact Score & 5-pillar calculation engine
│   ├── rule_engine.py          # Deterministic pedagogical rule engine for weak-topic discovery
│   ├── decision_engine.py      # 6-Stage Closed-Loop Agentic AI Pipeline
│   ├── gemini_service.py       # Google Gemini SDK integration with heuristic fallback bank
│   ├── gamification_service.py # Badge evaluation criteria, level thresholds, and streak calculations
│   └── scenario_bank.py        # Curated offline repository of 170 environmental dilemma scenarios
└── routers/                    # 10 modular APIRouters registered under /api/v1 prefix
```

---

## 2. API Endpoints Specification & Verification Matrix

The application registers **34 distinct endpoints** under `/api/v1`. Every major route has been audited and verified:

| Endpoint | Method | Purpose / Functionality | Auth Required | Source File | Status |
| :--- | :---: | :--- | :---: | :--- | :---: |
| `/api/v1/health` | GET | Liveness and platform health probe | None | `main.py` | **Verified (200)** |
| `/api/v1/auth/register` | POST | Student account registration with duplicate email check | None | `routers/auth.py` | **Verified** |
| `/api/v1/auth/login` | POST | Dual-parser login (JSON body & Form-data OAuth2) | None | `routers/auth.py` | **Verified (200)** |
| `/api/v1/auth/me` | GET | Retrieve authenticated profile details | Bearer JWT | `routers/auth.py` | **Verified (200)** |
| `/api/v1/twin/me` | GET | Fetch student's Digital Twin metrics and scores | Student JWT | `routers/twin.py` | **Verified (200)** |
| `/api/v1/twin/interests` | PUT | Update student environmental focus topics | Student JWT | `routers/twin.py` | **Verified (200)** |
| `/api/v1/twin/recommendation`| GET | Get rule-based personalized study recommendation | Student JWT | `routers/twin.py` | **Verified (200)** |
| `/api/v1/topics` | GET | List 5 core environmental topics | Student JWT | `routers/modules.py` | **Verified (200)** |
| `/api/v1/modules` | GET | List all 10 structured environmental modules | Student JWT | `routers/modules.py` | **Verified (200)** |
| `/api/v1/modules/{id}` | GET | Retrieve detailed module content, video URL & summary | Student JWT | `routers/modules.py` | **Verified (200)** |
| `/api/v1/modules/{id}/complete`| POST | Record lesson completion & recompute Knowledge score | Student JWT | `routers/modules.py` | **Verified** |
| `/api/v1/games/round` | GET | Retrieve 5 dilemma scenarios for interactive gameplay | Student JWT | `routers/games.py` | **Verified (200)** |
| `/api/v1/games/submit-round` | POST | Submit round responses, award XP, update Game score | Student JWT | `routers/games.py` | **Verified (200)** |
| `/api/v1/quiz/generate` | POST | AI dynamic generation of 5 MCQs per topic/level | Student JWT | `routers/quiz.py` | **Verified (200)** |
| `/api/v1/quiz/submit` | POST | Evaluate submitted quiz answers and log attempt | Student JWT | `routers/quiz.py` | **Verified** |
| `/api/v1/challenges/active`| GET | Retrieve daily/weekly active challenges | Student JWT | `routers/challenges.py`| **Verified (200)** |
| `/api/v1/challenges/{id}/complete`| POST | Mark challenge as completed by student | Student JWT | `routers/challenges.py`| **Verified** |
| `/api/v1/badges/me` | GET | Retrieve 8 badges with student unlock status | Student JWT | `routers/gamification.py`| **Verified (200)** |
| `/api/v1/leaderboard` | GET | Global student ranking by Eco Impact Score & XP | Student JWT | `routers/gamification.py`| **Verified (200)** |
| `/api/v1/activities` | POST | Upload real-world activity proof (multipart form) | Student JWT | `routers/activities.py`| **Verified** |
| `/api/v1/activities/me` | GET | List personal submitted activities and status | Student JWT | `routers/activities.py`| **Verified (200)** |
| `/api/v1/mentor/chat` | POST | Conversational AI Eco Mentor interaction | Student JWT | `routers/mentor.py` | **Verified (200)** |
| `/api/v1/mentor/history` | GET | Fetch chat conversation history | Student JWT | `routers/mentor.py` | **Verified (200)** |
| `/api/v1/teacher/dashboard`| GET | Class metrics, weak topics, pending actions count | Teacher JWT | `routers/teacher.py` | **Verified (200)** |
| `/api/v1/teacher/pending-students`| GET | List student registrations awaiting instructor review | Teacher JWT | `routers/teacher.py` | **Verified (200)** |
| `/api/v1/teacher/approve-student/{id}`| PUT | Approve pending student account | Teacher JWT | `routers/teacher.py` | **Verified** |
| `/api/v1/teacher/activities`| GET | List student real-world submissions for review | Teacher JWT | `routers/teacher.py` | **Verified (200)** |
| `/api/v1/teacher/activities/{id}`| PATCH | Approve or reject activity with feedback | Teacher JWT | `routers/teacher.py` | **Verified** |
| `/api/v1/teacher/students/{id}`| GET | Inspect specific student twin & performance | Teacher JWT | `routers/teacher.py` | **Verified (200)** |

---

## 3. Middleware, CORS & Error Handling

- **CORS:** Configured in `main.py` allowing origins `["*"]`, headers `["*"]`, and methods `["*"]` to ensure seamless communication during local Vite development.
- **Static File Serving:** Mounted under `/uploads` to serve uploaded student photographic proofs securely.
- **Exception Handling:** Standardized HTTP exceptions return JSON bodies conforming to `{"detail": "..."}` with standard HTTP status codes (`400`, `401`, `403`, `404`, `422`, `500`).
