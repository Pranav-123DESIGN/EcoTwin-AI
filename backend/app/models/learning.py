from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Topic(Base):
    __tablename__ = "topics"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(50), unique=True, nullable=False)
    
    modules = relationship("Module", back_populates="topic")
    games = relationship("Game", back_populates="topic")
    quiz_questions = relationship("QuizQuestion", back_populates="topic")
    quiz_attempts = relationship("QuizAttempt", back_populates="topic")
    activities = relationship("RealActivity", back_populates="topic")
    challenges = relationship("Challenge", back_populates="topic")
    recommendations = relationship("AIRecommendation", back_populates="topic")

class Module(Base):
    __tablename__ = "modules"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    title = Column(String(200), nullable=False)
    content_text = Column(Text, nullable=False)
    media_url = Column(String(255), nullable=True)
    ai_summary = Column(Text, nullable=True)
    difficulty = Column(String(20), default="beginner")  # beginner, intermediate, advanced
    created_at = Column(DateTime, default=datetime.utcnow)
    
    topic = relationship("Topic", back_populates="modules")
    completions = relationship("LessonCompletion", back_populates="module")

class LessonCompletion(Base):
    __tablename__ = "lesson_completions"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    module_id = Column(Integer, ForeignKey("modules.id"), nullable=False)
    completed_at = Column(DateTime, default=datetime.utcnow)
    pre_test_score = Column(Float, nullable=True)
    post_test_score = Column(Float, nullable=True)
    
    student = relationship("User", back_populates="lesson_completions")
    module = relationship("Module", back_populates="completions")
