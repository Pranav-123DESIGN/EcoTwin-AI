from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class DigitalTwin(Base):
    __tablename__ = "digital_twins"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    
    interests = Column(JSON, default=list)                     # ['Waste Management', ...]
    knowledge_json = Column(JSON, default=dict)                # {"Waste Management": 50.0, ...}
    engagement_score = Column(Float, default=0.0)             # 0-100
    consistency_score = Column(Float, default=0.0)            # 0-100
    eco_impact_score = Column(Float, default=0.0)             # 0-100 (weighted 0.3K + 0.2G + 0.2C + 0.2R + 0.1S)
    weak_topics = Column(JSON, default=list)                  # ['Waste Management']
    strong_topics = Column(JSON, default=list)                # ['Water Conservation']
    points = Column(Integer, default=0)
    level = Column(Integer, default=1)
    last_active_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="digital_twin")
