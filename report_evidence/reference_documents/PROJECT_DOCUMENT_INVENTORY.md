# EcoTwin AI — Project Document and Source Code Inventory

**Root Path:** `D:\FINAL YEAR PROJECT`  
**Date of Audit:** October 31, 2026  

---

## 1. University Source Documents (Preserved in `report_evidence/reference_documents/`)

| File Name | Location | Format | Description / Relevance |
| :--- | :--- | :---: | :--- |
| `1.Header.Page.1.2.Final-Scheme-A-26-27.docx` | `report_evidence/reference_documents/` | DOCX | Official Cover Page & Certificate Template with Group ID & Course Code. |
| `1.Header.Page.1.2.Final-Scheme-A-26-27.pdf` | `report_evidence/reference_documents/` | PDF | Rendered reference of the official cover & certificate page. |
| `2.Organization.of.ReportScheme-A-26-27.docx` | `report_evidence/reference_documents/` | DOCX | Mandatory report layout, preliminary page sequence, chapter index & headings. |
| `Project Review 1.pptx` | `report_evidence/reference_documents/` | PPTX | 24-slide Review-I presentation containing official objectives, architecture & IEEE citations. |
| `EcoTwin_AI_Synopsis.docx` | `C:\Users\hp\Documents\` | DOCX | Original project synopsis approved by the department. |

---

## 2. Technical Documentation & Build Plans

| File Name | Path | Description |
| :--- | :--- | :--- |
| `PROJECT_TECHNICAL_GUIDE.md` | `docs/PROJECT_TECHNICAL_GUIDE.md` | Comprehensive 730-line technical guide covering architecture, formulas, schemas, startup & viva Q&A. |
| `EcoTwin_AI_Build_Plan.md` | `EcoTwin_AI_Build_Plan.md` | Detailed architectural breakdown of all student and teacher modules and subscores. |

---

## 3. Backend Source Code (`backend/app/`)

### A. Core & Configuration
- `backend/app/config.py` — Settings, JWT secret, algorithm, access token expiration (1440 min), Gemini API key, upload paths.
- `backend/app/database.py` — SQLAlchemy connection setup, MySQL engine with automatic SQLite fallback (`ecotwin_ai.db`).
- `backend/app/main.py` — FastAPI application instantiation, CORS middleware, router registration, startup seeder trigger.
- `backend/app/seed.py` — Seed data generator for 5 topics, 10 learning modules, 8 badges, 5 challenges, 15 quiz questions, demo accounts.
- `backend/app/core/security.py` — `bcrypt` password hashing (`verify_password`, `get_password_hash`), JWT encode/decode, `get_current_user`, `require_role`.
- `backend/app/core/file_storage.py` — Local filesystem storage for real-world activity photographic proof uploads.

### B. Routers (`backend/app/routers/`)
- `auth.py` — Endpoints: `/register`, `/login` (supporting both JSON and Form-data), `/clerk-login`, `/me`.
- `twin.py` — Endpoints: `/twin/me`, `/twin/interests`, `/twin/recommendation`.
- `modules.py` — Endpoints: `/topics`, `/modules`, `/modules/{id}`, `/modules/{id}/complete`.
- `games.py` — Endpoints: `/games/round`, `/games/submit-round`, `/games/generate`, `/games/{id}/attempt`.
- `quiz.py` — Endpoints: `/quiz/generate`, `/quiz/submit`.
- `activities.py` — Endpoints: `/activities` (submit action with proof), `/activities/me`.
- `challenges.py` — Endpoints: `/challenges/active`, `/challenges/{id}/complete`.
- `gamification.py` — Endpoints: `/badges/me`, `/leaderboard`.
- `mentor.py` — Endpoints: `/mentor/chat`, `/mentor/history`.
- `teacher.py` — Endpoints: `/teacher/dashboard`, `/teacher/pending-students`, `/teacher/approve-student/{id}`, `/teacher/reject-student/{id}`, `/teacher/activities`, `/teacher/activities/{id}`, `/teacher/students/{id}`.

### C. Services (`backend/app/services/`)
- `scoring_service.py` — Eco Impact Score engine: $E = 0.25K + 0.25G + 0.20C + 0.20R + 0.10S$, level calculation ($Level = 1 + \lfloor XP/200 \rfloor$).
- `rule_engine.py` — Rule-based deterministic analysis identifying weak topics, quiz score thresholds, and activity progression.
- `gemini_service.py` — Google Gemini API client with fallback question bank and heuristic prompt templates.
- `gamification_service.py` — Badge evaluation logic, XP awarding, streak management.

### D. Models (`backend/app/models/`)
- `user.py`, `digital_twin.py`, `learning.py`, `games.py`, `quiz.py`, `activities.py`, `challenges.py`, `badges.py`, `mentor.py`.

---

## 4. Frontend Source Code (`frontend/src/`)

### A. Context & API Client
- `frontend/src/context/AuthContext.jsx` — Global authentication state, localStorage token storage, current user & twin cache.
- `frontend/src/api/client.js` — Axios client configured with base URL `http://localhost:8000/api/v1` and Bearer token interceptor.
- `frontend/src/api/api.js` — Centralized API calling functions for auth, twin, modules, games, quizzes, mentor, and teacher.

### B. Pages (`frontend/src/pages/`)
- `LoginPage.jsx` — Student authentication and registration toggle.
- `OnboardingPage.jsx` — 3-step environmental interest selection for new students.
- `DashboardPage.jsx` — Student home dashboard featuring Eco Impact Gauge, Twin Avatar, Quests, Streaks, Leaderboard snippet.
- `LearningModulesPage.jsx` — Topic-wise card grid with lesson contents, multimedia, and completion button.
- `GamesPage.jsx` — Interactive scenario cards with dilemma choices and immediate eco-feedback.
- `QuizPage.jsx` — Dynamic 5-question multiple choice assessment with scoring results.
- `ActivitiesPage.jsx` — Real-world action submission form with photo proof upload.
- `ChallengesPage.jsx` — Daily & weekly environmental sustainability quest board.
- `LeaderboardPage.jsx` — Global rankings by Eco Impact Score and points.
- `ProfilePage.jsx` — Student badges showcase and account overview.
- `MentorChatPage.jsx` — Dedicated AI Eco Mentor conversational interface.
- `teacher/TeacherLoginPage.jsx`, `TeacherRegisterPage.jsx`, `TeacherDashboardPage.jsx`, `ActivityReviewPage.jsx`, `StudentDetailPage.jsx`.

---

## 5. Database Persistence

- **Primary Active Database:** `backend/ecotwin_ai.db` (SQLite 3 relational database, 790 KB).
- **SQL Backup Schema:** `backend/ecotwin_ai_database.sql` (Relational DDL for MySQL deployment).
- **16 Tables:** `users`, `topics`, `badges`, `digital_twins`, `modules`, `games`, `quiz_questions`, `quiz_attempts`, `real_activities`, `challenges`, `student_badges`, `ai_recommendations`, `mentor_chats`, `lesson_completions`, `game_attempts`, `challenge_completions`.
