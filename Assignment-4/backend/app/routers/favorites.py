from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from ..database import get_db
from ..deps import get_current_user
from ..models import Favorite, Team, User
from ..schemas import TeamOut

router = APIRouter(prefix="/api/me/favorites", tags=["Favorites"])

@router.get("", response_model=list[TeamOut])
def list_favorites(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = (
        select(Team)
        .join(Favorite, Favorite.team_id == Team.id)
        .options(selectinload(Team.league))
        .where(Favorite.user_id == user.id)
        .order_by(Favorite.created_at.desc(), Favorite.id.desc())
    )
    return db.scalars(query).all()

@router.post("/{team_id}", response_model=TeamOut, status_code=status.HTTP_201_CREATED)
def add_favorite(team_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    team = db.get(Team, team_id)
    if team is None:
        raise HTTPException(status_code=404, detail="Team not found")

    existing = db.scalar(select(Favorite).where(Favorite.user_id == user.id, Favorite.team_id == team_id))
    if existing is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Team is already in favorites")

    db.add(Favorite(user_id=user.id, team_id=team_id))
    db.commit()

    return team

@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(team_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    favorite = db.scalar(select(Favorite).where(Favorite.user_id == user.id, Favorite.team_id == team_id))
    if favorite is None:
        raise HTTPException(status_code=404, detail="Team is not in favorites")

    db.delete(favorite)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
