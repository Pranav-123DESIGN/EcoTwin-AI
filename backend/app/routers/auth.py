from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.digital_twin import DigitalTwin
from app.models.learning import Topic
from app.schemas.all_schemas import UserRegister, UserLogin, Token, UserOut, ClerkLogin
from app.core.security import verify_password, get_password_hash, create_access_token, get_current_user
from app.services.decision_engine import decision_engine

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    # Check if user already exists
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists"
        )
        
    role = user_in.role.lower()
    if role not in ["student", "teacher"]:
        role = "student"
        
    user = User(
        name=user_in.name,
        email=user_in.email,
        password_hash=get_password_hash(user_in.password),
        role=role,
        created_at=datetime.utcnow()
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # If student, initialize Digital Twin
    if role == "student":
        topics = db.query(Topic).all()
        # Initialize knowledge baseline
        knowledge = {t.name: 40.0 for t in topics} if topics else {}
        
        twin = DigitalTwin(
            student_id=user.id,
            interests=user_in.interests or [],
            knowledge_json=knowledge,
            engagement_score=20.0,
            consistency_score=50.0,
            eco_impact_score=35.0,
            weak_topics=[t.name for t in topics] if topics else [],
            strong_topics=[],
            points=0,
            level=1,
            last_active_at=datetime.utcnow()
        )
        db.add(twin)
        db.commit()
        
        # Trigger initial recommendation
        decision_engine.run_pipeline(
            db, user.id, "initial_registration", {"interests": user_in.interests}
        )
        
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role, "name": user.name})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "name": user.name
    }

from sqlalchemy import func
from fastapi import Request

@router.post("/login", response_model=Token)
async def login(request: Request, db: Session = Depends(get_db)):
    content_type = request.headers.get("content-type", "")
    if "application/x-www-form-urlencoded" in content_type:
        form = await request.form()
        raw_email = form.get("username") or form.get("email") or ""
        raw_password = form.get("password") or ""
    else:
        try:
            body = await request.json()
        except Exception:
            body = {}
        raw_email = body.get("email") or body.get("username") or ""
        raw_password = body.get("password") or ""

    clean_email = str(raw_email).strip().lower()
    clean_password = str(raw_password).strip()

    if not clean_email or not clean_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required"
        )

    user = db.query(User).filter(func.lower(User.email) == clean_email).first()
    if not user or not verify_password(clean_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role, "name": user.name})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "name": user.name
    }

@router.post("/clerk-login", response_model=Token)
def clerk_login(login_in: ClerkLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email).first()
    
    if not user:
        # Create new user
        user = User(
            name=login_in.name,
            email=login_in.email,
            password_hash="clerk_managed", # No password needed for Clerk auth
            role="student",
            is_approved=True,
            created_at=datetime.utcnow()
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
        # Initialize Digital Twin for new student
        topics = db.query(Topic).all()
        knowledge = {t.name: 40.0 for t in topics} if topics else {}
        twin = DigitalTwin(
            student_id=user.id,
            interests=[],
            knowledge_json=knowledge,
            engagement_score=20.0,
            consistency_score=50.0,
            eco_impact_score=35.0,
            weak_topics=[t.name for t in topics] if topics else [],
            strong_topics=[],
            points=0,
            level=1,
            last_active_at=datetime.utcnow()
        )
        db.add(twin)
        db.commit()
    else:
        if not user.is_approved:
            user.is_approved = True
            db.commit()
        
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role, "name": user.name})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "name": user.name
    }

@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
