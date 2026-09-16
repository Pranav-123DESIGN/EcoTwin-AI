from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base

class Game(Base):
    __tablename__ = "games"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    scenario_text = Column(Text, nullable=False)
    difficulty = Column(String(20), default="intermediate")
    choices_json = Column(JSON, nullable=True)  # [{text, consequence, score}, ...]
    generated_at = Column(DateTime, default=datetime.utcnow)
    
    topic = relationship("Topic", back_populates="games")
    attempts = relationship("GameAttempt", back_populates="game")

class GameAttempt(Base):
    __tablename__ = "game_attempts"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    game_id = Column(Integer, ForeignKey("games.id"), nullable=False)
    score = Column(Float, nullable=False)
    choices_json = Column(JSON, nullable=True)
    attempted_at = Column(DateTime, default=datetime.utcnow)
    
    student = relationship("User", back_populates="game_attempts")
    game = relationship("Game", back_populates="attempts")
