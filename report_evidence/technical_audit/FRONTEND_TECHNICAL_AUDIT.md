# EcoTwin AI — Frontend Technical Audit

**Target Architecture:** Single Page Application (SPA)  
**Core Framework:** React 18 (Vite Bundler)  
**Styling Framework:** Tailwind CSS with Lucide Icons  
**Base Directory:** `D:\FINAL YEAR PROJECT\frontend\src`  
**Known Dev URL:** `http://localhost:5173/` (Login: `http://localhost:5173/login`)  

---

## 1. Frontend Architecture & Directory Tree

```
frontend/src/
├── App.jsx                     # Top-level Routing, Layout orchestration, ProtectedRoute bindings
├── main.jsx                    # React DOM entry point, BrowserRouter wrapper, AuthProvider integration
├── api/
│   ├── client.js               # Axios instance with base URL (http://localhost:8000/api/v1) & Bearer interceptor
│   └── api.js                  # Centralized asynchronous API invocation services
├── context/
│   ├── AuthContext.jsx         # Global authentication state, JWT storage in localStorage, user profile cache
│   └── ToastContext.jsx        # Notification banner & alert feedback provider
├── components/
│   ├── layout/                 # Navbar, Sidebar, ProtectedRoute, MobileBottomNav
│   ├── ecoScore/               # EcoImpactGauge, TwinBiosphereAvatar (SVG Ecosystem), EcoSimulatorModal
│   ├── gamification/           # BadgeGrid (8 badges), LevelProgressBar (XP & level thresholds)
│   ├── charts/                 # ClassWeakTopicsBar, TopicMasteryRadar (Chart.js visualizations)
│   ├── mentor/                 # FloatingMentorDrawer (Collapsible AI Mentor assistant)
│   └── recommendation/         # RecommendationCard (Next-step learning prompt card)
└── pages/
    ├── LoginPage.jsx           # Student credentials login & interactive registration tab
    ├── OnboardingPage.jsx      # Initial 3-step environmental interest selection screen
    ├── DashboardPage.jsx       # Student digital twin dashboard, score breakdown & quests
    ├── LearningModulesPage.jsx # Topic modules list, reading contents, post-test completion
    ├── GamesPage.jsx           # Scenario-based interactive dilemma cards with feedback
    ├── QuizPage.jsx            # Dynamic 5-question adaptive quiz assessment
    ├── ActivitiesPage.jsx      # Real-world eco activity submission form with photo proof upload
    ├── ChallengesPage.jsx      # Daily/Weekly sustainability quest tracker
    ├── LeaderboardPage.jsx     # Global student leaderboard ranked by Eco Impact Score & XP
    ├── ProfilePage.jsx         # Personal badge showcase and statistics overview
    ├── MentorChatPage.jsx      # Dedicated full-page AI Eco Mentor conversational window
    └── teacher/
        ├── TeacherLoginPage.jsx    # Instructor credential login
        ├── TeacherRegisterPage.jsx # Instructor account creation
        ├── TeacherDashboardPage.jsx# Class performance metrics, pending review counts, Chart.js views
        ├── ActivityReviewPage.jsx  # Student proof verification with Approve/Reject modal
        └── StudentDetailPage.jsx   # Individual student digital twin breakdown & topic mastery
```

---

## 2. Component-by-Component Source Audit

| Component / Page | Source File | Actual Functionality & UI Role | Verification Status |
| :--- | :--- | :--- | :---: |
| **Application Router** | `src/App.jsx` | Orchestrates client-side routing via `react-router-dom`. Enforces RBAC through `<ProtectedRoute allowedRole="student\|teacher">`. Auto-redirects new students with 0 selected interests to `/onboarding`. | **Verified** |
| **Authentication State** | `src/context/AuthContext.jsx` | Manages `token`, `user`, and `digitalTwin` in React state and `localStorage`. Injects `Authorization: Bearer <token>` into outgoing Axios requests. Automatically restores session on page reload. | **Verified** |
| **API Client** | `src/api/client.js` | Configures Axios with base URL `http://localhost:8000/api/v1`. Implements request interceptors for token injection and response interceptors for 401 handling. | **Verified** |
| **Student Login** | `src/pages/LoginPage.jsx` | Form handling for email and password. Submits JSON payload to `POST /api/v1/auth/login`. Displays inline validation alerts and links to teacher login. | **Verified** |
| **Student Dashboard** | `src/pages/DashboardPage.jsx` | Primary student interface. Displays Eco Impact Score, 5-pillar breakdown ($K, G, C, R, S$), Twin Biosphere Avatar, active daily quests, and personalized AI recommendations. | **Verified** |
| **Eco Impact Gauge** | `src/components/ecoScore/EcoImpactGauge.jsx` | SVG animated radial progress gauge illustrating overall Eco Impact Score (0–100) with color grading (Emerald, Amber, Coral). | **Verified** |
| **Twin Biosphere Avatar** | `src/components/ecoScore/TwinBiosphereAvatar.jsx` | Dynamic visual SVG canvas rendering the student's ecosystem health (Sprout, Sapling, Tree, Biosphere) reflecting current score. | **Verified** |
| **Scenario Games** | `src/pages/GamesPage.jsx` | Interactive decision cards. Renders dilemma scenarios with 4 choices. Highlights consequences of choices and logs game attempts. | **Verified** |
| **Quiz Interface** | `src/pages/QuizPage.jsx` | 5-question multiple choice assessment. Tracks question timer, calculates real-time score, and posts attempt to backend. | **Verified** |
| **Activity Submission** | `src/pages/ActivitiesPage.jsx` | Form allowing students to select topic, enter title/description, and upload real-world photo proofs (served via `/uploads`). | **Verified** |
| **AI Eco Mentor** | `src/components/mentor/FloatingMentorDrawer.jsx` | Collapsible drawer available across all pages. Features conversation history, quick action prompts, and dynamic LLM responses. | **Verified** |
| **Teacher Dashboard** | `src/pages/teacher/TeacherDashboardPage.jsx` | Instructor analytics portal. Displays total enrolled students, pending verification badges, and class topic mastery charts. | **Verified** |
| **Activity Review** | `src/pages/teacher/ActivityReviewPage.jsx` | Allows instructors to review photo proofs, assign status (`approved`/`rejected`), and provide feedback. | **Verified** |
| **Charts** | `src/components/charts/ClassWeakTopicsBar.jsx` | Visualizes class topic mastery and weak areas using Chart.js. | **Verified** |

---

## 3. Frontend Token Management & Error Handling

1. **Storage:** JWT access token is stored under the key `'ecotwin_token'` in browser `localStorage`.
2. **Persistence:** On application initialization, `AuthContext` queries `GET /api/v1/auth/me` and `GET /api/v1/twin/me` to refresh user data without requiring re-login.
3. **Logout:** Invoking `logout()` purges `localStorage`, clears user state, and redirects to `/login`.
4. **Network & Error States:** All form submissions and page loads wrap API calls in `try/catch/finally` blocks with visual spinner loading indicators and context toast banners.
