from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Badge(Base):
    __tablename__ = "badges"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False, unique=True)
    description = Column(Text, nullable=False)
    icon_url = Column(String(255), nullable=True)
    rule_key = Column(String(100), nullable=False)  # 'waste_warrior', 'streak_5', 'quiz_master', 'eco_activist', etc.

    students = relationship("StudentBadge", back_populates="badge")

class StudentBadge(Base):
    __tablename__ = "student_badges"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    badge_id = Column(Integer, ForeignKey("badges.id", ondelete="CASCADE"), nullable=False)
    earned_at = Column(DateTime, default=datetime.utcnow)
    
    student = relationship("User", back_populates="badges")
    badge = relationship("Badge", back_populates="students")

class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=True)
    recommended_action = Column(String(50), nullable=False)  # 'lesson', 'game', 'quiz', 'activity'
    reason_text = Column(Text, nullable=False)
    target_id = Column(Integer, nullable=True)                # optional id of module/game
    created_at = Column(DateTime, default=datetime.utcnow)
    acted_on = Column(Boolean, default=False)
    
    student = relationship("User", back_populates="recommendations")
    topic = relationship("Topic", back_populates="recommendations")
