from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Text, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Challenge(Base):
    __tablename__ = "challenges"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=True)
    frequency = Column(String(20), default="daily")  # daily, weekly
    points_reward = Column(Integer, default=20)
    active_from = Column(Date, default=date.today)
    active_to = Column(Date, nullable=True)
    
    topic = relationship("Topic", back_populates="challenges")
    completions = relationship("ChallengeCompletion", back_populates="challenge")

class ChallengeCompletion(Base):
    __tablename__ = "challenge_completions"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    challenge_id = Column(Integer, ForeignKey("challenges.id"), nullable=False)
    completed_at = Column(DateTime, default=datetime.utcnow)
    
    student = relationship("User", back_populates="challenge_completions")
    challenge = relationship("Challenge", back_populates="completions")
