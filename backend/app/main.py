import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import init_db
from app.routers import (
    auth_router,
    twin_router,
    modules_router,
    games_router,
    quiz_router,
    activities_router,
    challenges_router,
    gamification_router,
    mentor_router,
    teacher_router,
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Agentic AI-Based Gamified Personalized Environmental Education Platform"
)

# Enable CORS for frontend Vite dev server & production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded proofs
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers under API_V1_STR
api_prefix = settings.API_V1_STR
app.include_router(auth_router, prefix=api_prefix)
app.include_router(twin_router, prefix=api_prefix)
app.include_router(modules_router, prefix=api_prefix)
app.include_router(games_router, prefix=api_prefix)
app.include_router(quiz_router, prefix=api_prefix)
app.include_router(activities_router, prefix=api_prefix)
app.include_router(challenges_router, prefix=api_prefix)
app.include_router(gamification_router, prefix=api_prefix)
app.include_router(mentor_router, prefix=api_prefix)
app.include_router(teacher_router, prefix=api_prefix)

@app.on_event("startup")
def on_startup():
    init_db()
    # Run seeder to ensure initial topics, modules, badges, and demo teacher exist
    from app.seed import run_seed
    run_seed()

@app.get("/")
def root():
    return {
        "message": "EcoTwin AI Backend API is running.",
        "frontend_url": "http://localhost:5173",
        "docs_url": "http://localhost:8000/docs",
        "api_prefix": settings.API_V1_STR
    }

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "platform": "EcoTwin AI", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
