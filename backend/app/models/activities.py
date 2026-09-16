from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class RealActivity(Base):
    __tablename__ = "real_activities"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    title = Column(String(200), nullable=True)
    description = Column(Text, nullable=False)
    proof_url = Column(String(255), nullable=True)
    status = Column(String(20), default="pending")  # pending, approved, rejected
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    feedback = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    reviewed_at = Column(DateTime, nullable=True)
    
    student = relationship("User", foreign_keys=[student_id], back_populates="activities")
    teacher = relationship("User", foreign_keys=[teacher_id])
    topic = relationship("Topic", back_populates="activities")
