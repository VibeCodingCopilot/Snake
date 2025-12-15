from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.config.database import Base


class Highscore(Base):
    """Highscore model for database"""
    __tablename__ = "highscores"

    id = Column(Integer, primary_key=True, index=True)
    player_name = Column(String(100), nullable=False)
    score = Column(Integer, nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    def __repr__(self):
        return f"<Highscore(id={self.id}, player={self.player_name}, score={self.score})>"
