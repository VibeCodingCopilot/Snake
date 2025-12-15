from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.config.database import get_db
from app.schemas.highscore import HighscoreCreate, HighscoreResponse
from app.services.highscore_service import HighscoreService

router = APIRouter()


@router.get("/highscores", response_model=List[HighscoreResponse])
async def get_highscores(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """
    Get top highscores
    
    - **limit**: Number of highscores to return (default: 10, max: 100)
    """
    if limit > 100:
        limit = 100
    
    highscores = HighscoreService.get_highscores(db, limit=limit)
    return highscores


@router.post("/highscores", response_model=HighscoreResponse, status_code=201)
async def create_highscore(
    highscore: HighscoreCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new highscore entry
    
    - **playerName**: Name of the player (1-100 characters)
    - **score**: Score achieved (must be >= 0)
    """
    try:
        db_highscore = HighscoreService.create_highscore(db, highscore)
        return db_highscore
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save highscore: {str(e)}")
