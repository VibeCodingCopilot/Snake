from sqlalchemy.orm import Session
from app.models.highscore import Highscore
from app.schemas.highscore import HighscoreCreate
from typing import List


class HighscoreService:
    """Service layer for highscore operations"""

    @staticmethod
    def get_highscores(db: Session, limit: int = 10) -> List[Highscore]:
        """Get top highscores"""
        return (
            db.query(Highscore)
            .order_by(Highscore.score.desc(), Highscore.created_at.asc())
            .limit(limit)
            .all()
        )

    @staticmethod
    def create_highscore(db: Session, highscore: HighscoreCreate) -> Highscore:
        """Create new highscore entry"""
        db_highscore = Highscore(
            player_name=highscore.player_name,
            score=highscore.score
        )
        db.add(db_highscore)
        db.commit()
        db.refresh(db_highscore)
        return db_highscore

    @staticmethod
    def get_player_best_score(db: Session, player_name: str) -> int:
        """Get player's best score"""
        result = (
            db.query(Highscore)
            .filter(Highscore.player_name == player_name)
            .order_by(Highscore.score.desc())
            .first()
        )
        return result.score if result else 0
