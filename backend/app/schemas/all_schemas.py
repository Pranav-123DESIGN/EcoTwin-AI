from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "student" # student or teacher
    interests: Optional[List[str]] = Field(default_factory=list)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ClerkLogin(BaseModel):
    email: EmailStr
    name: str

class InterestsUpdate(BaseModel):
    interests: List[str]

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int
    name: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime
    
    class Config:
        from_attributes = True

# --- Digital Twin Schemas ---
class DigitalTwinOut(BaseModel):
    id: int
    student_id: int
    interests: List[str] = []
    knowledge_json: Dict[str, float] = {}
    engagement_score: float = 0.0
    consistency_score: float = 0.0
    eco_impact_score: float = 0.0
    weak_topics: List[str] = []
    strong_topics: List[str] = []
    points: int = 0
    level: int = 1
    k_score: Optional[float] = 0.0
    g_score: Optional[float] = 0.0
    c_score: Optional[float] = 0.0
    r_score: Optional[float] = 0.0
    s_score: Optional[float] = 0.0
    last_active_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class RecommendationOut(BaseModel):
    id: int
    student_id: int
    topic_id: Optional[int] = None
    topic_name: Optional[str] = None
    recommended_action: str
    reason_text: str
    target_id: Optional[int] = None
    created_at: Optional[datetime] = None
    acted_on: bool = False
    
    class Config:
        from_attributes = True

# --- Learning Schemas ---
class TopicOut(BaseModel):
    id: int
    name: str
    
    class Config:
        from_attributes = True

class ModuleOut(BaseModel):
    id: int
    topic_id: int
    topic_name: Optional[str] = None
    title: str
    content_text: str
    media_url: Optional[str] = None
    ai_summary: Optional[str] = None
    difficulty: str
    completed: bool = False
    
    class Config:
        from_attributes = True

class LessonCompleteRequest(BaseModel):
    pre_test_score: Optional[float] = None
    post_test_score: float = 100.0

# --- Scenario Games Schemas ---
class GameChoice(BaseModel):
    text: str
    consequence: Optional[str] = None
    score: Optional[float] = 0.0

class GameGenerateRequest(BaseModel):
    topic_id: int
    difficulty: Optional[str] = "intermediate"

class GameOut(BaseModel):
    id: int
    topic_id: int
    topic_name: str
    scenario_text: str
    difficulty: str
    choices: List[Any]

class GameAttemptRequest(BaseModel):
    choice_index: int

class GameAttemptOut(BaseModel):
    attempt_id: int
    score: float
    choice_text: str
    consequence: str
    points_earned: int
    new_eco_impact_score: float

class ScenarioQuestion(BaseModel):
    id: int
    question_number: int
    topic_id: int
    topic_name: str
    scenario_text: str
    difficulty: str
    options: List[str]          # Exactly 4 options: A, B, C, D
    correct_option: str         # 'A', 'B', 'C', or 'D'
    explanation: str            # Detailed educational rationale for mistake learning

class GameRoundOut(BaseModel):
    topic_id: int
    topic_name: str
    difficulty: str
    total_questions: int        # 10
    questions: List[ScenarioQuestion]

class GameAnswerSubmission(BaseModel):
    game_id: int
    selected_option: str        # 'A', 'B', 'C', or 'D'

class GameRoundSubmitRequest(BaseModel):
    topic_id: int
    difficulty: str
    answers: List[GameAnswerSubmission]

class QuestionMistakeReview(BaseModel):
    game_id: int
    question_number: int
    scenario_text: str
    options: List[str]
    selected_option: str
    correct_option: str
    is_correct: bool
    explanation: str

class GameRoundSubmitOut(BaseModel):
    total_questions: int
    correct_count: int
    score_percentage: float
    points_earned: int
    new_eco_impact_score: float
    passed: bool
    mistakes_count: int
    review: List[QuestionMistakeReview]


# --- AI Quiz Schemas ---
class QuizGenerateRequest(BaseModel):
    topic_id: int
    difficulty: Optional[str] = "beginner"

class QuizQuestionOut(BaseModel):
    id: int
    question_text: str
    options: List[str]
    difficulty: str

class QuizSubmitRequest(BaseModel):
    topic_id: int
    answers: Dict[str, str] # question_id as string -> 'A'/'B'/'C'/'D'

class QuizSubmitOut(BaseModel):
    attempt_id: int
    score: float
    correct_count: int
    total_questions: int
    explanations: Dict[str, str]
    correct_answers: Dict[str, str]
    points_earned: int
    new_eco_impact_score: float

# --- Real-World Activities Schemas ---
class ActivityOut(BaseModel):
    id: int
    student_id: int
    student_name: Optional[str] = None
    topic_id: int
    topic_name: Optional[str] = None
    title: Optional[str] = None
    description: str
    proof_url: Optional[str] = None
    status: str
    feedback: Optional[str] = None
    submitted_at: datetime
    reviewed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ActivityReviewRequest(BaseModel):
    status: str # approved | rejected
    feedback: Optional[str] = None

# --- Challenges Schemas ---
class ChallengeOut(BaseModel):
    id: int
    title: str
    description: str
    topic_id: Optional[int] = None
    topic_name: Optional[str] = None
    frequency: str
    points_reward: int
    completed: bool = False

    class Config:
        from_attributes = True

# --- Gamification Schemas ---
class BadgeOut(BaseModel):
    id: int
    name: str
    description: str
    icon_url: Optional[str] = None
    rule_key: str
    earned: bool = False
    earned_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class LeaderboardEntry(BaseModel):
    rank: int
    student_id: int
    name: str
    points: int
    level: int
    eco_impact_score: float

# --- Mentor Schemas ---
class MentorChatRequest(BaseModel):
    message: str

class MentorChatOut(BaseModel):
    id: int
    message: str
    response: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Teacher Dashboard Schemas ---
class TeacherDashboardOut(BaseModel):
    total_students: int
    avg_eco_impact: float
    pending_activities_count: int
    weak_topic_distribution: Dict[str, int]
    top_students: List[LeaderboardEntry]
