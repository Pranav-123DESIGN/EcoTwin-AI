# EcoTwin AI — Technical Architecture & Defense Guide

**Project Title:** EcoTwin AI — An Agentic AI-Based Gamified Personalized Environmental Education Platform  
**Target Audience:** Final Year B.Tech Computer Science & Engineering Project Examination / Viva Voce  
**Tech Stack:** FastAPI (Python 3.10), SQLAlchemy ORM, SQLite / MySQL, React 18 + Vite, Tailwind CSS, Google Gemini 1.5 Flash API, OAuth2 JWT Bearer Tokens (HS256).

---

## 1. Executive System Architecture

EcoTwin AI models an environmental learner's digital twin dynamically. When students complete learning modules, quizzes, decision-scenario challenges, and physical real-world sustainability activities, an **Agentic Decision Engine** processes their telemetry across 5 core ecological topics:
1. **Waste Management**
2. **Water Conservation**
3. **Energy Conservation**
4. **Climate Change**
5. **Biodiversity**

```
┌────────────────────────────────────────────────────────────────────────┐
│                   FRONTEND: React 18 + Vite SPA                        │
│   (Student Dashboard, Living Biosphere Avatar, Radar Chart, Chat)      │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ HTTP REST (JSON) + Bearer JWT
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│               BACKEND: FastAPI Web Application (Uvicorn)               │
│  ├── Routers: /auth, /twin, /modules, /games, /quiz, /activities, etc. │
│  ├── Core: Security (bcrypt + PyJWT), Database Session Dependency      │
│  ├── Services: Scoring Engine, Gamification, Rule Engine, Gemini AI   │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ SQLAlchemy 2.0 ORM
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                      PERSISTENT SQL DATABASE                           │
│  Primary: MySQL ('ecotwin_ai') | Automatic Fallback: SQLite            │
│  (16 relational tables storing users, twins, quiz attempts, proofs)   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend-to-Backend Request Flow

### A. API Base URL and Interceptors
All requests from the React application originate from [`frontend/src/api/client.js`](file:///d:/FINAL%20YEAR%20PROJECT/frontend/src/api/client.js):
- **Base URL:** `http://localhost:8000/api/v1` (configured dynamically via `import.meta.env.VITE_API_URL` or `window.location.hostname:8000/api/v1`).
- **JWT Injection:** An Axios request interceptor inspects browser `localStorage.getItem('ecotwin_token')`. If present, it attaches the header:
  ```http
  Authorization: Bearer <token>
  ```
- **Error Interception:** If any endpoint returns `HTTP 401 Unauthorized`, the interceptor clears stale credentials and redirects students to `/login` or instructors to `/teacher/login`.

### B. Route Prefixing Architecture
- FastAPI mounts all modular routers in [`backend/app/main.py`](file:///d:/FINAL%20YEAR%20PROJECT/backend/app/main.py) with `prefix=settings.API_V1_STR` (`/api/v1`).
- Sub-routers specify their functional paths (e.g., `prefix="/auth"`, `prefix="/twin"`, `prefix="/teacher"`).
- Standardized routes prevent duplicate path bugs:
  - Auth: `/api/v1/auth/login`, `/api/v1/auth/register`
  - Digital Twin: `/api/v1/twin/me`, `/api/v1/twin/recommendation`
  - Gamification: `/api/v1/badges/me`, `/api/v1/leaderboard`
  - Instructor Console: `/api/v1/teacher/dashboard`, `/api/v1/teacher/activities`

---

## 3. SQL Database Architecture, ORM & Persistence

### A. Engine & Graceful Fallback Strategy
Defined in [`backend/app/database.py`](file:///d:/FINAL%20YEAR%20PROJECT/backend/app/database.py):
1. **Primary Attempt:** Attempts to connect to MySQL (`localhost:3306`, user: `root`). If MySQL is running, it creates the database `ecotwin_ai` automatically.
2. **Production-Ready Fallback:** If MySQL is not installed or connection times out, it gracefully falls back to local SQLite at `sqlite:///./ecotwin_ai.db`.
3. **Session Management:** Uses SQLAlchemy `sessionmaker(bind=engine)`. FastAPI endpoints utilize dependency injection (`db: Session = Depends(get_db)`) using a generator function that cleanly closes database connections via `finally: db.close()`.

### B. Relational Schema & Tables (16 Core Tables)
| Table Name | Primary Keys & Foreign Keys | Core Purpose |
| :--- | :--- | :--- |
| `users` | `id` (PK) | Stores accounts, hashed passwords, roles (`student`, `teacher`), and `is_approved`. |
| `digital_twins` | `id` (PK), `student_id` (FK $\to$ `users.id`) | Stores knowledge vectors (`knowledge_json`), engagement, consistency, eco impact score, level, and points. |
| `topics` | `id` (PK) | The 5 canonical environmental topics. |
| `modules` | `id` (PK), `topic_id` (FK $\to$ `topics.id`) | Curriculum lessons, foundational texts, and AI summaries. |
| `lesson_completions`| `id` (PK), `student_id` (FK), `module_id` (FK)| Tracks completed modules and reading test scores. |
| `quiz_questions` | `id` (PK), `topic_id` (FK) | MCQ questions, 4 JSON options, and pedagogical explanations. |
| `quiz_attempts` | `id` (PK), `student_id` (FK), `topic_id` (FK)| Stores student answers, timestamp, and percentage score. |
| `games` | `id` (PK), `topic_id` (FK) | 150 scenario decision challenges across 3 difficulty tiers. |
| `game_attempts` | `id` (PK), `student_id` (FK), `game_id` (FK) | Decision history and scenario points earned. |
| `challenges` | `id` (PK), `topic_id` (FK) | Daily & weekly sustainability quests (e.g., Plastic Audits). |
| `challenge_completions`| `id` (PK), `student_id` (FK), `challenge_id` (FK)| Completed recurring quests and streak trackers. |
| `real_activities` | `id` (PK), `student_id` (FK), `teacher_id` (FK)| Physical sustainability proof uploads (`/uploads/...`) pending instructor grading. |
| `badges` | `id` (PK) | Gamification achievements and unlock rules (`rule_key`). |
| `student_badges` | `id` (PK), `student_id` (FK), `badge_id` (FK)| Audit log of earned badges with timestamp. |
| `ai_recommendations`| `id` (PK), `student_id` (FK), `topic_id` (FK)| Trajectory suggestions generated by the decision engine. |
| `mentor_chats` | `id` (PK), `student_id` (FK) | History of AI conversations with the Eco Mentor. |

---

## 4. Authentication, Security & Role-Based Authorization

### A. Password Hashing (bcrypt)
Passwords are never stored in plain text. Handled in [`backend/app/core/security.py`](file:///d:/FINAL%20YEAR%20PROJECT/backend/app/core/security.py):
- `get_password_hash(password)`: Generates a cryptographically strong salt (`bcrypt.gensalt()`) and hashes the password string.
- `verify_password(plain_password, hashed_password)`: Compares candidate inputs against the stored hash in $O(1)$ constant time against timing attacks.

### B. JWT Token Generation & Validation
- **Algorithm:** HMAC-SHA256 (`HS256`).
- **Payload Claims:**
  ```json
  {
    "sub": "14",
    "role": "student",
    "name": "Aria Sharma",
    "exp": 1729350000
  }
  ```
- **Token Verification:** `get_current_user` extracts the token, verifies the signature against `settings.JWT_SECRET`, parses the subject `sub` (`user_id`), and queries the database for the active user.

### C. Role-Based Access Control (RBAC)
FastAPI dependency injection guarantees endpoint security at the HTTP level:
```python
def require_role(required_role: str):
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation not permitted for role '{current_user.role}'. Requires '{required_role}'."
            )
        return current_user
    return role_checker
```
- A student attempting to hit `/api/v1/teacher/dashboard` or `/api/v1/teacher/activities` is rejected with `HTTP 403 Forbidden` on the backend, irrespective of any browser or client modifications.

---

## 5. Digital Twin Scoring Engine & Agentic AI Workflow

### A. The Deterministic Eco Impact Formula
The core metric of EcoTwin AI is deterministic and explainable:
$$\text{Eco Impact Score} = 0.30 \cdot K + 0.20 \cdot G + 0.20 \cdot C + 0.20 \cdot R + 0.10 \cdot S$$

| Component | Code Symbol | Description | Data Source |
| :--- | :---: | :--- | :--- |
| **Knowledge** | $K$ (30%) | Multi-dimensional topic proficiency | Average of 5 domain mastery scores |
| **Games** | $G$ (20%) | Decision Scenario Performance | Average score across `game_attempts` |
| **Challenges** | $C$ (20%) | Quest Completion Rate | Ratio of completed active challenges |
| **Real Actions**| $R$ (20%) | Verified Physical Activities | Instructor-approved proofs (20 pts each, capped at 100) |
| **Consistency**| $S$ (10%) | Active streak & session recency | Decays with inactivity (>3 days) |

### B. Agentic Next Best Action Pipeline
Implemented in [`backend/app/services/rule_engine.py`](file:///d:/FINAL%20YEAR%20PROJECT/backend/app/services/rule_engine.py) and [`decision_engine.py`](file:///d:/FINAL%20YEAR%20PROJECT/backend/app/services/decision_engine.py):
1. **Stage 1 (Observe):** Inspects user telemetry event (lesson finished, quiz attempted, inactivity detected).
2. **Stage 2 (Analyze):** Categorizes topics into Weak ($<50\%$), Intermediate ($50\%\text{--}75\%$), and Mastered ($>75\%$), sorted ascending by proficiency.
3. **Stage 3 (Decide):**
   - If consistency drops ($<40\%$), recommends a quick 3-minute scenario challenge.
   - If weak topics exist, targets the lowest mastery topic with a foundational lesson.
   - If intermediate, suggests a decision-scenario challenge to bridge knowledge into practice.
   - If mastered, suggests a real-world physical sustainability task with photo proof submission.
4. **Stage 4 (Act & Learn):** Records the recommendation audit log in `ai_recommendations`.

---

## 6. How to Run the Project (Windows PowerShell)

### Step 1: Start the Backend (Terminal 1)
```powershell
cd "d:\FINAL YEAR PROJECT\backend"
& ".\venv\Scripts\python.exe" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
*Backend URL:* `http://localhost:8000`  
*Swagger Documentation:* `http://localhost:8000/docs`

### Step 2: Start the Frontend (Terminal 2)
```powershell
cd "d:\FINAL YEAR PROJECT\frontend"
$env:PATH = "d:\FINAL YEAR PROJECT\.tools\node;" + $env:PATH
npm run dev -- --host 0.0.0.0 --port 5173
```
*Frontend URL:* `http://localhost:5173`

---

## 7. How to Safely Inspect Real SQL Records

Execute this one-liner in PowerShell using the Python environment:
```powershell
& "d:\FINAL YEAR PROJECT\backend\venv\Scripts\python.exe" -c "
from app.database import SessionLocal
from app.models.user import User
from app.models.digital_twin import DigitalTwin

db = SessionLocal()
print('=== USERS ===')
for u in db.query(User).all():
    print(f'ID: {u.id:<3} | Role: {u.role:<8} | Approved: {str(u.is_approved):<5} | Email: {u.email} | Name: {u.name}')

print('\n=== DIGITAL TWINS ===')
for t in db.query(DigitalTwin).all():
    print(f'Student ID: {t.student_id} | Level: {t.level} | Points: {t.points} | Eco Impact: {t.eco_impact_score} | Mastery: {t.knowledge_json}')
"
```

---

## 7B. Verification Matrix: Tested vs. Untested / External Capabilities

To ensure complete academic and technical transparency during defense, the project components are categorized by their verification status:

| Module / Workflow | Verification Status | Evidence in Active Codebase | Notes / Conditions |
| :--- | :---: | :--- | :--- |
| **User Registration & Duplicate Guard** | **VERIFIED (PASSED)** | `tests/verify_all_functionalities.py` | Hashed via `bcrypt`, duplicate email returns `400`. |
| **Student Login (`student@1gmail.com`)** | **VERIFIED (PASSED)** | `POST /api/v1/auth/login` | Issues valid HS256 JWT, loads Aria Sharma's profile. |
| **Instructor Login (`faculty@1gmail.com`)** | **VERIFIED (PASSED)** | `POST /api/v1/auth/login` | Issues valid HS256 JWT, grants access to teacher console. |
| **Role-Based Authorization (RBAC)** | **VERIFIED (PASSED)** | `require_role("teacher")` in `security.py` | Student tokens attempting to access `/teacher/*` return `403`. |
| **Token Rejection (Missing / Invalid)** | **VERIFIED (PASSED)** | `OAuth2PasswordBearer` in `security.py` | Unauthenticated or corrupted tokens return `401`. |
| **Digital Twin Scoring Formula** | **VERIFIED (PASSED)** | `scoring_service.py` | Deterministic $0.3K + 0.2G + 0.2C + 0.2R + 0.1S$ computation. |
| **Next Best Action Recommendation** | **VERIFIED (PASSED)** | `rule_engine.py` & `decision_engine.py` | Analyzes weakest non-mastered topic ascending by score. |
| **What-If Simulator Sandbox** | **VERIFIED (PASSED)** | `EcoSimulatorModal.jsx` | Non-destructive client-side simulation with Reset button. |
| **Gamification & Badges Engine** | **VERIFIED (PASSED)** | `gamification_service.py` | Dynamically unlocks topic badges on mastery $\ge 75\%$. |
| **Instructor Student Approval** | **VERIFIED (PASSED)** | `teacher.py` (`/approve-student/{id}`) | Updates `is_approved = True` in SQLite `users` table. |
| **Real Action Proof Uploads & Review** | **VERIFIED (PASSED)** | `activities.py` & `teacher.py` | Multipart upload to `/uploads/`, state updates to `approved`. |
| **Production Bundle Compilation** | **VERIFIED (PASSED)** | `npm run build` | 1639 modules bundled cleanly without compilation errors. |
| **Google Gemini AI Live Integration** | **CONFIGURED & DEPENDENT** | `gemini_service.py` | Uses `GEMINI_API_KEY` from `.env`. If key is expired or internet is offline, falls back to deterministic rule responses. |
| **Clerk Third-Party SSO** | **OPTIONAL / SEPARATE** | `LoginPage.jsx` & `/auth/clerk-login` | Preserved for Google/SSO; local student & instructor JWT login is primary and completely offline-capable. |
| **MySQL Dual Database Mode** | **CONFIGURED & TESTED** | `database.py` | If MySQL on port 3306 is running, creates `ecotwin_ai`; if absent, runs seamlessly on SQLite fallback. |

---

## 8. Step-by-Step Viva Demonstration Checklist

1. **Student Login Demonstration:**
   - Go to `http://localhost:5173/login`.
   - Click "1-Click Demo Student Access" or type `student@1gmail.com` / `12345678`.
   - Point out the **Authoritative Eco Impact Score** in the header pill and main gauge.
   - Open **Formula Details** to show examiners the exact mathematical composition ($0.3K + 0.2G + 0.2C + 0.2R + 0.1S$).
   - Show the dynamic **5-Topic Mastery Radar** and the **Domain Telemetry Breakdown** with spread analysis.
   - Show that **Waste Warrior** and **Biodiversity Champion** badges are unlocked based on actual student mastery.
   - Click **What-If Simulator**, move the sliders to simulate score improvements, and click **Reset Simulation** to prove non-destructive sandbox behavior.

2. **Instructor Workflow Demonstration:**
   - Open an incognito window or log out.
   - Go to `http://localhost:5173/teacher/login`.
   - Sign in as `faculty@1gmail.com` / `faculty1234`.
   - Demonstrate the **Analytics Console** displaying total students and class-wide weak topic distributions.
   - Navigate to **Student Approval Queue** and show pending registrations (e.g. *Rohit Sharma*).
   - Navigate to **Proof Approval Queue** to show uploaded photos of physical actions, submit written feedback, and approve.
   - Explain how approving an activity dynamically credits +20 points and increases the student's $R$ score.

3. **Backend Swagger Inspection:**
   - Open `http://localhost:8000/docs`.
   - Show the green **Authorize** button. Paste the student JWT.
   - Execute `GET /api/v1/twin/me` to show the raw JSON payload matching the React UI.
   - Execute `GET /api/v1/teacher/dashboard` with the student token to prove backend `HTTP 403 Forbidden` RBAC rejection.

---

## 8B. Common Errors & Troubleshooting (Quick Reference)

| Scenario / Error Message | Root Cause | Solution |
| :--- | :--- | :--- |
| **`HTTP 401 Unauthorized` on API call** | Token missing, expired, or invalid secret. | Check `localStorage` for `ecotwin_token`. Re-login to generate a fresh 7-day Bearer token. |
| **`HTTP 403 Forbidden` on `/teacher/*`** | Logged-in account has `role: "student"`. | Sign in with an instructor account (`faculty@1gmail.com`) to access instructor console. |
| **`HTTP 400 Bad Request: Account already exists`** | Registering with an existing email. | Use a unique email or sign in with existing credentials. |
| **`MySQL connection failed ... Falling back to SQLite`** | Local MySQL service (port 3306) not running. | Normal & expected. The system automatically runs on local `backend/ecotwin_ai.db`. |
| **`Vite: npm error missing script dev`** | Running command outside the `frontend` folder. | Ensure current directory is `d:\FINAL YEAR PROJECT\frontend`. |
| **Gemini AI chat returns rule-based fallback** | Offline environment or expired Gemini API key. | Expected graceful degradation. The rule engine continues to provide deterministic advice. |
| **Port 8000 or 5173 already in use** | Previous process left running in background. | Run `Get-Process python, node \| Stop-Process -Force` in PowerShell, then re-launch. |

---

## 9. Top 15 Final-Year Viva / Defense Questions & Answers

### Q1: What makes EcoTwin AI an "Agentic AI" platform rather than a simple quiz app?
**Answer:** Most educational apps are static and reactive. EcoTwin AI implements an autonomous 4-stage Agentic Decision Loop (Observe $\to$ Analyze $\to$ Decide $\to$ Act). The platform continuously observes learner interactions across 5 distinct dimensions, analyzes competency gaps using a deterministic rule engine, synthesizes personalized recommendations, and adjusts the student's digital twin state without human intervention.

### Q2: Why did you choose a deterministic formula for the Eco Impact Score instead of a black-box machine learning model?
**Answer:** In educational technology and environmental auditing, **explainability and trust** are paramount. A black-box neural network cannot explain why a student received a 56.5 vs a 57.0 score. Our deterministic formula ($0.3K + 0.2G + 0.2C + 0.2R + 0.1S$) provides transparent, accountable feedback: students know precisely how much their knowledge, decisions, challenges, real-world actions, and consistency contribute to their planetary impact.

### Q3: How is data persisted, and what happens if MySQL is unavailable?
**Answer:** The system uses SQLAlchemy 2.0 ORM with a resilient dual-database adapter in `database.py`. On startup, it attempts to connect to a high-concurrency MySQL server; if MySQL is offline or unconfigured, it automatically falls back to an embedded SQLite database (`ecotwin_ai.db`). All tables, relationships, and foreign keys are preserved identically across both SQL dialects.

### Q4: How does JWT authentication work in your architecture?
**Answer:** Upon successful verification of the bcrypt password hash in `/api/v1/auth/login`, the backend signs a JSON Web Token with HMAC-SHA256 containing user claims (`sub`, `role`, `name`, `exp`). The frontend stores this token in browser local storage and auto-injects it as a `Bearer` token in Axios request interceptors. Protected FastAPI endpoints validate the token signature and expiration via OAuth2 dependencies.

### Q5: How do you prevent a student from accessing teacher privileges?
**Answer:** We enforce defense-in-depth. While the frontend conditionally hides instructor links, the authoritative security resides in FastAPI dependencies using `require_role("teacher")`. Even if a user alters client-side code, attempts to forge an HTTP request to instructor endpoints will fail with `HTTP 403 Forbidden` because their cryptographic JWT signature carries `role: "student"`.

### Q6: How does the system handle real-world physical sustainability actions?
**Answer:** Students submit photo evidence of physical actions (e.g. tree planting, composting) via `POST /api/v1/activities` (multipart form data). The image is safely stored in `/uploads`, and a database record is created with `status: "pending"`. Instructors review submissions in their approval console. Approving an activity awards +20 points and increases the student's $R$ (Real Action) score.

### Q7: What role does Google Gemini 1.5 Flash play in the system?
**Answer:** Gemini AI serves two primary functions via `gemini_service.py`:
1. **Curriculum Summarization:** Generates pedagogical key-takeaway summaries for learning modules.
2. **AI Eco Mentor:** A conversational mentor (`/mentor/chat`) grounded with the student's real-time digital twin state (current level, points, authoritative Eco Impact score, and domain proficiencies).

### Q8: How does the What-If Simulator work without corrupting student records?
**Answer:** The What-If Simulator is a client-side sandbox component (`EcoSimulatorModal.jsx`). It takes the student's current live telemetry as a baseline and allows temporary slider adjustments to recalculate a hypothetical Eco Impact Score. No `POST` or `PUT` request is dispatched to the backend, ensuring permanent records remain unaltered. A "Reset Simulation" button reverts state to live data.

### Q9: How are badges awarded, and how did you resolve the Waste Warrior badge issue?
**Answer:** Badges are evaluated in `gamification_service.py`. Previously, topic badges only checked for completed lessons and quizzes in database records. We enhanced the engine to evaluate whether the student's domain mastery in `knowledge_json` is $\ge 75\%$. Since Aria Sharma has 85% Waste Management mastery, `evaluate_badges()` automatically awards the Waste Warrior badge.

### Q10: How do you prevent duplicate registrations and handle database integrity?
**Answer:** In `auth.py`, registration explicitly queries `db.query(User).filter(User.email == user_in.email).first()`. If an existing email is detected, the transaction aborts with `HTTP 400 Bad Request`. Furthermore, database foreign keys enforce referential integrity between users and their digital twin, quiz attempts, and activity proofs.

### Q11: How do you handle password security?
**Answer:** Passwords are never stored in plaintext. We utilize `bcrypt` with automated salt generation. During login, `bcrypt.checkpw()` hashes the candidate string and verifies it against the database hash.

### Q12: Why are there 5 fixed environmental topics?
**Answer:** The 5 domains (Waste, Water, Energy, Climate, Biodiversity) represent the core United Nations Sustainable Development Goals (SDGs 6, 7, 12, 13, 14, 15). Structuring telemetry across 5 fixed dimensions allows balanced radar visualization and consistent competency scoring across class cohorts.

### Q13: How does the frontend handle token expiry?
**Answer:** In `client.js`, an Axios response interceptor checks for `HTTP 401 Unauthorized`. If an access token expires (default 7 days or custom interval), the interceptor removes `ecotwin_token` and `ecotwin_user` from `localStorage` and redirects the user to the login screen.

### Q14: How are scenario games structured?
**Answer:** In `scenario_bank.py`, 150 deterministic real-world dilemmas are seeded across 5 topics and 3 difficulty levels (beginner, intermediate, advanced). Each scenario provides 4 choices with varying environmental impact and points consequences.

### Q15: How would this platform scale in a production environment?
**Answer:**
1. **Application Server:** FastAPI can be deployed across multiple worker processes using Uvicorn or Gunicorn behind Nginx.
2. **Database:** Transition from SQLite to managed MySQL or PostgreSQL with read-replicas and connection pooling.
3. **Asset Storage:** Move local `/uploads` storage to an S3-compatible cloud object store with CDN caching.
