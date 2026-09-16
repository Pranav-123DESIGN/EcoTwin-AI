from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False, default="student")  # student, teacher
    is_approved = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    digital_twin = relationship("DigitalTwin", back_populates="user", uselist=False, cascade="all, delete-orphan")
    lesson_completions = relationship("LessonCompletion", back_populates="student", cascade="all, delete-orphan")
    game_attempts = relationship("GameAttempt", back_populates="student", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="student", cascade="all, delete-orphan")
    activities = relationship("RealActivity", foreign_keys="RealActivity.student_id", back_populates="student", cascade="all, delete-orphan")
    challenge_completions = relationship("ChallengeCompletion", back_populates="student", cascade="all, delete-orphan")
    badges = relationship("StudentBadge", back_populates="student", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="student", cascade="all, delete-orphan")
    mentor_chats = relationship("MentorChat", back_populates="student", cascade="all, delete-orphan")
