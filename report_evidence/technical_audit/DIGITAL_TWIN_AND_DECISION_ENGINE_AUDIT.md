# EcoTwin AI — Digital Twin & Decision Engine Audit

**Modules:**  
- `backend/app/services/decision_engine.py`  
- `backend/app/services/scoring_service.py`  
- `backend/app/services/rule_engine.py`  
- `backend/app/models/digital_twin.py`  

---

## 1. Environmental Digital Twin Learner Model

The Digital Twin in EcoTwin AI is **not a static mark sheet**; it is an active, evolving software representation of each student's ecological literacy, game mastery, and real-world habits.

### A. State Parameters Stored in Database (`digital_twins` table)

| Parameter | Type | Meaning & Representation |
| :--- | :---: | :--- |
| `knowledge_json` | `JSON` | Topic-wise proficiency percentage (0–100%) across all 5 environmental topics. |
| `k_score` | `FLOAT` | Overall Knowledge component: Average of all 5 topic mastery scores. |
| `g_score` | `FLOAT` | Game Performance component: Average score achieved across scenario dilemmas. |
| `c_score` | `FLOAT` | Challenge Completion component: Percentage of active challenges fulfilled. |
| `r_score` | `FLOAT` | Real-World Activities component: Normalized score of teacher-approved actions. |
| `s_score` | `FLOAT` | Consistency component: Activity streak and recency decay factor. |
| `eco_impact_score` | `FLOAT` | Overall composite sustainability literacy index (0–100). |
| `weak_topics` | `JSON` | Dynamically calculated list of topics where mastery is below 60%. |
| `strong_topics` | `JSON` | List of topics where student has demonstrated $\ge 75\%$ mastery. |
| `points` (XP) | `INTEGER` | Cumulative gamification experience points earned across all features. |
| `level` | `INTEGER` | Student progression tier ($Level = 1 + \lfloor XP / 200 \rfloor$). |
| `last_active_at` | `DATETIME`| Timestamp of the latest platform interaction for consistency tracking. |

---

## 2. Mathematical Eco Impact Score Formulation

The platform's composite Eco Impact Score ($EIS$) is computed by `ScoringService.recompute_and_update_twin`:

$$EIS = 0.30 \cdot K + 0.20 \cdot G + 0.20 \cdot C + 0.20 \cdot R + 0.10 \cdot S$$

Where:
1. **$K$ (Knowledge, 30% weight):**
   $$K = \frac{1}{N} \sum_{i=1}^{N} \text{TopicMastery}_i$$
   Combines quiz attempt scores and post-lesson test evaluations.
2. **$G$ (Game Performance, 20% weight):**
   Average score achieved across all scenario game rounds.
3. **$C$ (Challenge Completion, 20% weight):**
   $$\text{Ratio} = \left( \frac{\text{Completed Challenges}}{\text{Total Available Challenges}} \right) \times 100$$
4. **$R$ (Real-World Activities, 20% weight):**
   Teacher-verified actions (each approved activity contributes 20 points, capped at 100 for 5 activities).
5. **$S$ (Consistency / Habits, 10% weight):**
   Maintained at 100 for daily activity; decays gracefully if inactive for $> 3$ days.

---

## 3. The 6-Stage Agentic AI Decision Loop

EcoTwin AI implements a **genuine closed-loop agentic cycle** codified in `decision_engine.py`:

```mermaid
graph TD
    A[1. OBSERVE] -->|Student Completes Event| B[2. ANALYZE]
    B -->|Rule Engine Detects Weakness| C[3. DECIDE]
    C -->|Recompute 5-Pillar Twin Scores| D[4. RECOMMEND]
    D -->|Decision Table Logic| E[5. GENERATE]
    E -->|Gemini Dynamic Content| F[6. LEARN]
    F -->|Persist Audit Log & Recalibrate| A

    style A fill:#E8F5E9,stroke:#2E7D32,stroke-width:2px
    style B fill:#E1F5FE,stroke:#0277BD,stroke-width:2px
    style C fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style D fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px
    style E fill:#FBE9E7,stroke:#D84315,stroke-width:2px
    style F fill:#E0F2F1,stroke:#00695C,stroke-width:2px
```

1. **Stage 1 (Observe):** The backend intercepts student events (lesson completed, quiz answered, dilemma resolved, or activity approved).
2. **Stage 2 (Analyze):** The Rule Engine evaluates topic performance and flags weak areas ($< 60\%$).
3. **Stage 3 (Decide):** The scoring service updates sub-scores and recalculates the composite Eco Impact Score.
4. **Stage 4 (Recommend):** A pedagogical decision table selects the optimal learning intervention (e.g., recommend *Biodiversity Module* if Biodiversity is weakest).
5. **Stage 5 (Generate):** Gemini generates fresh, targeted questions or scenarios avoiding past mistakes.
6. **Stage 6 (Learn & Adapt):** Recommendation is committed to `ai_recommendations`, badge criteria are evaluated, and the new baseline is set.
