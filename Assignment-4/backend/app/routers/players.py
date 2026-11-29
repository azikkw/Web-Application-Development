from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from ..database import get_db
from ..deps import require_admin
from ..models import Player, Team
from ..pagination import PageParams, paginate
from ..schemas import Page, PlayerOut, PlayerUpdate, Position
from .teams import ensure_shirt_number_free

router = APIRouter(prefix="/api/players", tags=["Players"])

def get_player_or_404(player_id: int, db: Session) -> Player:
    player = db.get(Player, player_id)

    if player is None:
        raise HTTPException(status_code=404, detail="Player not found")

    return player

@router.get("", response_model=Page[PlayerOut])
def list_players(
    search: str | None = Query(None, max_length=100, description="Part of the player name"),
    team_id: int | None = Query(None, ge=1, description="Only players of this team"),
    league_id: int | None = Query(None, ge=1, description="Only players of teams in this league"),
    position: Position | None = Query(None, description="GK, DF, MF or FW"),
    min_age: int | None = Query(None, ge=15, le=50),
    max_age: int | None = Query(None, ge=15, le=50),
    params: PageParams = Depends(),
    db: Session = Depends(get_db),
):
    if min_age is not None and max_age is not None and min_age > max_age:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="min_age cannot be greater than max_age")

    query = select(Player).options(selectinload(Player.team)).order_by(Player.name, Player.id)

    if search:
        query = query.where(Player.name.ilike(f"%{search.strip()}%"))
    if team_id is not None:
        query = query.where(Player.team_id == team_id)
    if league_id is not None:
        query = query.join(Team).where(Team.league_id == league_id)
    if position is not None:
        query = query.where(Player.position == position)
    if min_age is not None:
        query = query.where(Player.age >= min_age)
    if max_age is not None:
        query = query.where(Player.age <= max_age)

    return paginate(db, query, params)

@router.get("/{player_id}", response_model=PlayerOut)
def get_player(player_id: int, db: Session = Depends(get_db)):
    return get_player_or_404(player_id, db)

@router.patch("/{player_id}", response_model=PlayerOut, dependencies=[Depends(require_admin)])
def update_player(player_id: int, data: PlayerUpdate, db: Session = Depends(get_db)):
    player = get_player_or_404(player_id, db)
    changes = data.model_dump(exclude_none=True)

    if "shirt_number" in changes:
        ensure_shirt_number_free(db, player.team_id, changes["shirt_number"], exclude_player_id=player.id)

    for key, value in changes.items():
        setattr(player, key, value)

    db.commit()
    db.refresh(player)

    return player

@router.delete("/{player_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_player(player_id: int, db: Session = Depends(get_db)):
    player = get_player_or_404(player_id, db)

    db.delete(player)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
