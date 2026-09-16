from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class QuizQuestion(Base):
    __tablename__ = "quiz_questions"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    question_text = Column(Text, nullable=False)
    options_json = Column(JSON, nullable=False)        # ["A...", "B...", "C...", "D..."]
    correct_option = Column(String(5), nullable=False) # 'A', 'B', 'C', or 'D'
    explanation = Column(Text, nullable=True)
    difficulty = Column(String(20), default="beginner") # beginner, intermediate, advanced
    generated_by = Column(String(20), default="gemini")
    created_at = Column(DateTime, default=datetime.utcnow)
    
    topic = relationship("Topic", back_populates="quiz_questions")

class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    question_ids = Column(JSON, nullable=False)        # [1, 2, 3, 4, 5]
    answers_json = Column(JSON, nullable=False)        # {"1": "A", "2": "C", ...}
    score = Column(Float, nullable=False)              # 0 - 100
    attempted_at = Column(DateTime, default=datetime.utcnow)
    
    student = relationship("User", back_populates="quiz_attempts")
    topic = relationship("Topic", back_populates="quiz_attempts")
