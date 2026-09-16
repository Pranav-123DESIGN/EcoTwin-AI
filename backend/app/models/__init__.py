from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.learning import Topic, Module, LessonCompletion
from app.models.games import Game, GameAttempt
from app.models.quiz import QuizQuestion, QuizAttempt
from app.models.activities import RealActivity
from app.models.challenges import Challenge, ChallengeCompletion
from app.models.gamification import Badge, StudentBadge, AIRecommendation
from app.models.mentor import MentorChat

__all__ = [
    "User",
    "DigitalTwin",
    "Topic",
    "Module",
    "LessonCompletion",
    "Game",
    "GameAttempt",
    "QuizQuestion",
    "QuizAttempt",
    "RealActivity",
    "Challenge",
    "ChallengeCompletion",
    "Badge",
    "StudentBadge",
    "AIRecommendation",
    "MentorChat",
]
