from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class HighscoreBase(BaseModel):
    """Base highscore schema"""
    player_name: str = Field(..., min_length=1, max_length=100, alias="playerName")
    score: int = Field(..., ge=0)

    model_config = ConfigDict(populate_by_name=True)


class HighscoreCreate(HighscoreBase):
    """Schema for creating highscore"""
    pass


class HighscoreResponse(HighscoreBase):
    """Schema for highscore response"""
    id: int
    created_at: datetime = Field(..., alias="createdAt")

    model_config = ConfigDict(
        from_attributes=True,
        populate_by_name=True
    )
