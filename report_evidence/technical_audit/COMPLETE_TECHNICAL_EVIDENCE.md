# EcoTwin AI — Complete Technical Evidence Repository

This comprehensive technical repository provides the consolidated empirical evidence needed to author:
- **Chapter 3: System Analysis & Design**
- **Chapter 4: Hardware and Software Requirements**
- **Chapter 5: System Implementation**

---

## 1. System Specifications & Requirements (Chapter 3 & 4)

### A. Functional Requirements
- **FR1:** The system shall provide secure authentication for students and teachers using bcrypt password hashing and JWT access tokens (`POST /api/v1/auth/login`).
- **FR2:** The system shall initialize an Environmental Digital Twin upon student onboarding to maintain a dynamic profile of learner mastery across 5 topics (`GET /api/v1/twin/me`).
- **FR3:** The system shall deliver modular environmental curriculum with auto-generated AI summaries (`GET /api/v1/modules`).
- **FR4:** The system shall provide an interactive decision dilemma scenario game engine with scoring feedback (`GET /api/v1/games/round`).
- **FR5:** The system shall dynamically generate 5-question adaptive quizzes tailored to the student's current proficiency level (`POST /api/v1/quiz/generate`).
- **FR6:** The system shall allow students to upload real-world sustainability action proofs with teacher review workflows (`POST /api/v1/activities`).
- **FR7:** The system shall calculate a composite Eco Impact Score using a 5-pillar mathematical model ($K, G, C, R, S$).

### B. Hardware & Software Requirements
- **Development Hardware:** Intel Core i5/i7 Processor, 16 GB DDR4 RAM, 512 GB NVMe SSD, 1080p Display, Broadband Internet.
- **Client Hardware:** Any web-enabled desktop, laptop, or tablet with modern browser support.
- **Software Stack:** Windows 11 / Linux, Python 3.12 (FastAPI, Uvicorn, SQLAlchemy, Pydantic), Node.js v20 (React 18, Vite, Tailwind CSS, Axios, Chart.js), SQLite 3 / MySQL 8.0, Google Gemini AI API (`google.generativeai`).

---

## 2. Technical Evidence for System Implementation (Chapter 5)

### A. Authentication & JWT Token Issuance (`backend/app/routers/auth.py`)
```python
# Dual-Parser Login supporting React JSON and Swagger Form-Data
@router.post("/login", response_model=Token)
async def login(request: Request, db: Session = Depends(get_db)):
    content_type = request.headers.get("content-type", "")
    if "application/x-www-form-urlencoded" in content_type:
        form = await request.form()
        raw_email = form.get("username") or form.get("email") or ""
        raw_password = form.get("password") or ""
    else:
        body = await request.json()
        raw_email = body.get("email") or body.get("username") or ""
        raw_password = body.get("password") or ""
        
    user = db.query(User).filter(func.lower(User.email) == raw_email.strip().lower()).first()
    if not user or not verify_password(raw_password.strip(), user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
        
    token = create_access_token(data={"sub": str(user.id), "role": user.role, "name": user.name})
    return {"access_token": token, "token_type": "bearer", "role": user.role, "user_id": user.id, "name": user.name}
```

### B. 5-Pillar Eco Impact Score Engine (`backend/app/services/scoring_service.py`)
```python
# Recompute Eco Impact Score (EIS = 0.30K + 0.20G + 0.20C + 0.20R + 0.10S)
@classmethod
def recompute_and_update_twin(cls, db: Session, student_id: int) -> DigitalTwin:
    twin = db.query(DigitalTwin).filter(DigitalTwin.student_id == student_id).first()
    k_score, topic_scores = cls.calculate_knowledge_component(db, student_id, twin)
    g_score = cls.calculate_game_component(db, student_id)
    c_score = cls.calculate_challenge_component(db, student_id)
    r_score = cls.calculate_real_activity_component(db, student_id)
    s_score = cls.calculate_consistency_component(db, student_id)
    
    eco_impact = (0.30 * k_score) + (0.20 * g_score) + (0.20 * c_score) + (0.20 * r_score) + (0.10 * s_score)
    twin.eco_impact_score = round(eco_impact, 1)
    twin.knowledge_json = topic_scores
    twin.updated_at = datetime.utcnow()
    db.commit()
    return twin
```

### C. Generative AI Prompt & Offline Fallback Bank (`backend/app/services/gemini_service.py`)
```python
def generate_quiz(self, topic_name: str, difficulty: str = "beginner", past_questions=None, weak_subtopics=None):
    if self.client:
        prompt = f"Generate 5 MCQs on '{topic_name}' at '{difficulty}' level. Avoid: {past_questions}. Focus on: {weak_subtopics}. Return strictly valid JSON."
        try:
            response = self.model.generate_content(prompt, generation_config={"temperature": 0.3})
            return json.loads(clean_markdown(response.text))
        except Exception as e:
            print(f"Fallback triggered: {e}")
    return self._get_fallback_quiz(topic_name, difficulty, past_questions)
```

---

## 3. Unverified Features & Technical Delimitations

1. **Automated Computer Vision Verification:** Real-world activity photo proofs are evaluated via human teacher verification in `ActivityReviewPage.jsx`. An automated image classification model was intentionally avoided to preserve reliability and academic feasibility.
2. **Third-Party Social Authentication:** While Clerk authentication endpoints (`/clerk-login`) exist in the schema, the platform prioritizes native, self-contained bcrypt/JWT authentication to eliminate external identity provider dependencies.
3. **Multi-Region Cloud Deployment:** Tested and verified on local multi-tier architectures (Vite on port 5173, FastAPI on port 8000, SQLite fallback on port 3306).
