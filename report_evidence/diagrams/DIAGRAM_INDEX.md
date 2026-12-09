# EcoTwin AI — Diagram Index & Source Definitions

**Directory:** `D:\FINAL YEAR PROJECT\report_evidence\diagrams\`  
**Target Chapter:** Chapter 3 (System Analysis & Design)  
**Diagram Standard:** UML 2.5 & Structured Analysis (Yourdon / DeMarco DFD)  
**Format:** Editable Mermaid Specifications with Structured Technical Explanations  

---

## 1. Catalog of Report Diagrams

| Diagram Number | Title | Type / Model | Core System Elements Represented |
| :---: | :--- | :--- | :--- |
| **Figure 3.1** | System Architecture Diagram | Multi-Tier Architectural Diagram | Presentation Layer (React), API/Gateway (FastAPI), Service/Rule Layer, AI Engine (Gemini), Persistence (SQLite/MySQL). |
| **Figure 3.2** | System Block Diagram | High-Level Block Decomposition | Client SPA, Fast Route Dispatcher, Scoring Engine, Fallback Scenario Bank, Database. |
| **Figure 3.3** | UML Use-Case Diagram | Behavioral UML Diagram | Student Actors, Teacher Actors, System/AI Actors, and their operational use cases. |
| **Figure 3.4** | UML Sequence Diagram | Interaction Sequence Diagram | Closed-loop Quiz & Dilemma Game interaction from frontend to Rule Engine, Twin recomputation, and response. |
| **Figure 3.5** | UML Activity Diagram | Operational Workflow Diagram | Real-world activity submission, photo upload, teacher review, approval/rejection, and twin update. |
| **Figure 3.6** | Entity-Relationship (ER) Diagram | Relational Conceptual Schema | 16 verified tables, 3NF keys, cardinalities, and foreign-key links. |
| **Figure 3.7** | Data Flow Diagram (DFD Level 0) | Context Diagram | High-level data boundaries between Student, Teacher, EcoTwin AI, and External Gemini API. |
| **Figure 3.8** | Data Flow Diagram (DFD Level 1) | Process Decomposition Diagram | Internal data flows between Auth, Digital Twin Manager, Game Engine, Quiz Engine, Review Engine, and DB. |
| **Figure 3.9** | 6-Stage Agentic Decision Flow | Pedagogical Algorithm Flowchart | Observe $\rightarrow$ Analyze $\rightarrow$ Decide $\rightarrow$ Recommend $\rightarrow$ Generate $\rightarrow$ Learn cycle. |

---

## 2. Complete Diagram Source Specifications

### A. Figure 3.1 — System Architecture Diagram
```mermaid
graph TD
    subgraph Client_Layer["Presentation Layer (Client-Side)"]
        UI["React 18 SPA (Vite)"]
        TW["Tailwind CSS UI System"]
        Axios["Axios API Client + Interceptor"]
        UI --- TW
        UI --- Axios
    end

    subgraph API_Gateway["API & Routing Layer (FastAPI)"]
        Router["FastAPI Gateway (/api/v1)"]
        Auth["OAuth2 & JWT Bearer Handler"]
        CORS["CORS & Static File Mount (/uploads)"]
        Router --- Auth
        Router --- CORS
    end

    subgraph Service_Logic["Business & Decision Layer"]
        ScoreEng["Scoring Service (5-Pillar Eco Impact)"]
        RuleEng["Pedagogical Rule Engine"]
        DecEng["6-Stage Agentic Decision Engine"]
        GamEng["Gamification & Badge Evaluator"]
        ScoreEng --- DecEng
        RuleEng --- DecEng
        GamEng --- DecEng
    end

    subgraph AI_Intelligence["Intelligence & Fallback Layer"]
        GeminiClient["Google Gemini AI (1.5/3.6 Flash)"]
        FallbackBank["Curated Fallback Bank (170 Scenarios)"]
        GeminiClient -.->|On Quota / Disconnect| FallbackBank
    end

    subgraph Persistence_Layer["Data Persistence Layer"]
        SQLA["SQLAlchemy 2.0 ORM Engine"]
        SQLite["Primary Local Database (ecotwin_ai.db)"]
        MySQL["Production Relational DB (MySQL)"]
        SQLA --- SQLite
        SQLA -.->|Optional Config| MySQL
    end

    Axios -->|HTTP/REST with JWT| Router
    Router --> Service_Logic
    Service_Logic --> AI_Intelligence
    Service_Logic --> SQLA
```

---

### B. Figure 3.3 — UML Use-Case Diagram
```mermaid
flowchart LR
    Student((Student))
    Teacher((Teacher))
    GeminiAI((Gemini AI))

    subgraph Platform["EcoTwin AI Platform Boundaries"]
        UC1[Register & Authenticate]
        UC2[Onboard & Select Interests]
        UC3[View Digital Twin & Eco Impact Score]
        UC4[Study Environmental Modules]
        UC5[Play Universal Scenario Game]
        UC6[Attempt Adaptive AI Quizzes]
        UC7[Submit Real-World Eco Proofs]
        UC8[Chat with AI Eco Mentor]
        UC9[Review & Verify Student Proofs]
        UC10[Inspect Class Mastery Analytics]
        UC11[Approve / Reject Student Accounts]
        UC12[Generate Dynamic Quizzes & Scenarios]
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7
    Student --> UC8

    Teacher --> UC1
    Teacher --> UC9
    Teacher --> UC10
    Teacher --> UC11

    UC6 -.->|Invokes| UC12
    UC5 -.->|Invokes| UC12
    UC8 -.->|Invokes| GeminiAI
    UC12 -.->|Queries API| GeminiAI
```

---

### C. Figure 3.7 — Data Flow Diagram (DFD Level 0 Context Diagram)
```mermaid
graph LR
    S[Student] -- Credentials, Choices, Proofs, Chat --> P((0.0<br/>EcoTwin AI<br/>Platform))
    P -- Scores, Twin State, Scenarios, Quizzes, Feedback --> S

    T[Teacher] -- Reviews, Approvals, Feedback --> P
    P -- Class Analytics, Proof Queue, Student Records --> T

    P -- Pedagogical Prompts, Mistake Context --> G[Google Gemini API]
    G -- Generated MCQs, Dilemmas, Mentor Guidance --> P
```

---

### D. Figure 3.8 — Data Flow Diagram (DFD Level 1 Decomposition)
```mermaid
graph TD
    S[Student] -->|1. Credentials| P1((1.0 Auth & Session Engine))
    P1 -->|Store User / Issue JWT| D1[(users)]
    
    S -->|2. Interests & Events| P2((2.0 Digital Twin Manager))
    P2 <-->|Read / Write Twin State| D2[(digital_twins)]
    
    S -->|3. Game Choice| P3((3.0 Scenario Game Engine))
    P3 <-->|Dilemma Scenarios & Attempts| D3[(games / game_attempts)]
    P3 -->|Trigger Score Update| P2
    
    S -->|4. Quiz Answers| P4((4.0 Adaptive Quiz Engine))
    P4 <-->|Questions & Attempts| D4[(quiz_questions / quiz_attempts)]
    P4 -->|Trigger Knowledge Update| P2
    
    S -->|5. Action Proof| P5((5.0 Real Activity Handler))
    P5 -->|Upload Proof & Record| D5[(real_activities)]
    
    T[Teacher] -->|6. Review Action| P6((6.0 Teacher Review Portal))
    P6 <-->|Update Status & Feedback| D5
    P6 -->|Trigger Real-Score Update| P2
    
    P2 -->|Query Weaknesses| P7((7.0 Rule & Decision Engine))
    P7 <-->|Commit Recommendation| D6[(ai_recommendations)]
```
