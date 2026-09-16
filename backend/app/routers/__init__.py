from app.routers.auth import router as auth_router
from app.routers.twin import router as twin_router
from app.routers.modules import router as modules_router
from app.routers.games import router as games_router
from app.routers.quiz import router as quiz_router
from app.routers.activities import router as activities_router
from app.routers.challenges import router as challenges_router
from app.routers.gamification import router as gamification_router
from app.routers.mentor import router as mentor_router
from app.routers.teacher import router as teacher_router

__all__ = [
    "auth_router",
    "twin_router",
    "modules_router",
    "games_router",
    "quiz_router",
    "activities_router",
    "challenges_router",
    "gamification_router",
    "mentor_router",
    "teacher_router",
]
