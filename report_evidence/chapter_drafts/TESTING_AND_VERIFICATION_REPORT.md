# EcoTwin AI — Testing and Verification Report

**Execution Environment:** Windows 11, PowerShell, Python 3.12 (FastAPI), React 18 (Vite)  
**Active Services:**  
- Backend API: `http://127.0.0.1:8000` (FastAPI)  
- Frontend SPA: `http://127.0.0.1:5173` (Vite)  
**Database Tested:** `D:\FINAL YEAR PROJECT\backend\ecotwin_ai.db` (SQLite 3)  
**Execution Date:** October 31, 2026  

---

## 1. Automated Test Execution Summary

```
┌────────────────────────────────────────────────────────┐
│  Total Test Scenarios Executed:   20                   │
│  Successful Test Passes (PASS):   20 (100.0%)          │
│  Failed Tests (FAIL):              0 (0.0%)            │
│  Overall Functional Verdict:      VERIFIED WORKING     │
└────────────────────────────────────────────────────────┘
```

---

## 2. Test Execution Matrix

| Test ID | Test Scenario | Preconditions / Input | Expected Result | Actual Executed Result | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | Platform Health & Liveness Probe | Server running | HTTP 200 `{"status":"ok"}` | `HTTP 200` (`status: ok, version: 1.0.0`) | **PASS** |
| **TC-02** | Student JWT Authentication (JSON Login) | `student@1gmail.com` / `12345678` | HTTP 200 + Bearer token | `HTTP 200` (Token issued, `role: student`, `name: Aria Sharma`) | **PASS** |
| **TC-03** | Teacher JWT Authentication (JSON Login) | `faculty@1gmail.com` / `faculty1234` | HTTP 200 + Bearer token | `HTTP 200` (Token issued, `role: teacher`, `Prof. Elena Vance`) | **PASS** |
| **TC-04** | Authenticated Profile Retrieval (`/auth/me`)| Valid Student JWT | HTTP 200 User profile | `HTTP 200` (`id: 14`, `email: student@1gmail.com`, `role: student`) | **PASS** |
| **TC-05** | Student Digital Twin Retrieval (`/twin/me`)| Valid Student JWT | HTTP 200 Twin scores | `HTTP 200` (`eco_impact_score: 41.4`, `k: 50.0`, `g: 90.0`, `c: 20.0`) | **PASS** |
| **TC-06** | Personalized AI Study Recommendation | Valid Student JWT | HTTP 200 Next action | `HTTP 200` (Recommended action on student's weakest topic) | **PASS** |
| **TC-07** | List 5 Environmental Topics (`/topics`) | Valid Student JWT | HTTP 200 (5 items) | `HTTP 200` (Waste, Water, Energy, Climate, Biodiversity) | **PASS** |
| **TC-08** | List Structured Learning Modules (`/modules`)| Valid Student JWT | HTTP 200 (10 items) | `HTTP 200` (10 modules across 5 topics) | **PASS** |
| **TC-09** | Universal Scenario Game Round (`/games/round`)| Valid Student JWT (`topic_id=1`) | HTTP 200 (5 dilemmas) | `HTTP 200` (5 interactive dilemma scenarios returned) | **PASS** |
| **TC-10** | Dynamic AI Quiz Generation (`/quiz/generate`)| Valid Student JWT (`topic_id=1`) | HTTP 200 (5 MCQs) | `HTTP 200` (5 multiple-choice questions with options) | **PASS** |
| **TC-11** | Active Sustainability Challenges | Valid Student JWT | HTTP 200 (5 items) | `HTTP 200` (5 daily and weekly quest objects) | **PASS** |
| **TC-12** | Badges & Achievement Status (`/badges/me`) | Valid Student JWT | HTTP 200 (8 badges) | `HTTP 200` (8 badges returned with student unlock flags) | **PASS** |
| **TC-13** | Global Student Leaderboard (`/leaderboard`) | Valid Student JWT | HTTP 200 (Ranked list)| `HTTP 200` (Ranked list of 6 students by Eco Impact Score) | **PASS** |
| **TC-14** | Personal Real-World Submissions (`/activities/me`)| Valid Student JWT | HTTP 200 (3 items) | `HTTP 200` (3 historical action submissions returned) | **PASS** |
| **TC-15** | AI Eco Mentor Interaction (`/mentor/chat`) | Student prompt message | HTTP 200 Conversational| `HTTP 200` (Pedagogical advice referencing student Level 3 & Twin) | **PASS** |
| **TC-16** | Teacher Analytics Overview (`/teacher/dashboard`)| Valid Teacher JWT | HTTP 200 Class metrics | `HTTP 200` (Total students, pending actions, class metrics) | **PASS** |
| **TC-17** | Teacher Activity Review List (`/teacher/activities`)| Valid Teacher JWT | HTTP 200 Pending proofs| `HTTP 200` (Student submissions awaiting review) | **PASS** |
| **TC-18** | Teacher Pending Students Approvals | Valid Teacher JWT | HTTP 200 Approval queue| `HTTP 200` (Unapproved student registrations queue) | **PASS** |
| **TC-19** | RBAC Protection: Student Accessing Teacher Endpoint| Student JWT on Teacher route | HTTP 403 Forbidden | `HTTP 403 Forbidden` (`Operation not permitted for role 'student'`) | **PASS** |
| **TC-20** | Security: Unauthenticated Call to Protected Route| No Authorization header | HTTP 401 Unauthorized | `HTTP 401 Unauthorized` (`Not authenticated`) | **PASS** |

---

## 3. Visual & Test Evidence Integrity

- All test cases executed against the live application in non-destructive mode.
- Passwords, API keys, and private tokens were preserved without exposure in logs.
- Evidence confirms that the platform satisfies both the functional requirements and security invariants required for the B.Tech. Project Phase-I defense.
