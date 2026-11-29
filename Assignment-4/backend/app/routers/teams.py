from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload
from ..database import get_db
from ..deps import require_admin
from ..models import League, Player, Team
from ..pagination import PageParams, paginate
from ..schemas import Page, PlayerCreate, PlayerOut, TeamIn, TeamOut

router = APIRouter(prefix="/api/teams", tags=["Teams"])

def get_team_or_404(team_id: int, db: Session) -> Team:
    team = db.get(Team, team_id)

    if team is None:
        raise HTTPException(status_code=404, detail="Team not found")

    return team

def ensure_league_exists(league_id: int, db: Session) -> None:
    if db.get(League, league_id) is None:
        raise HTTPException(status_code=404, detail="League not found")

def ensure_shirt_number_free(db: Session, team_id: int, shirt_number: int, exclude_player_id: int | None = None) -> None:
    query = select(Player.id).where(Player.team_id == team_id, Player.shirt_number == shirt_number)
    if exclude_player_id is not None:
        query = query.where(Player.id != exclude_player_id)

    if db.scalar(query) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Shirt number {shirt_number} is already taken in this team",
        )

@router.get("", response_model=Page[TeamOut])
def list_teams(
    search: str | None = Query(None, max_length=100, description="Part of the team name or city"),
    league_id: int | None = Query(None, ge=1, description="Only teams of this league"),
    params: PageParams = Depends(),
    db: Session = Depends(get_db),
):
    query = select(Team).options(selectinload(Team.league)).order_by(Team.name, Team.id)

    if search:
        pattern = f"%{search.strip()}%"
        query = query.where(or_(Team.name.ilike(pattern), Team.city.ilike(pattern)))
    if league_id is not None:
        query = query.where(Team.league_id == league_id)

    return paginate(db, query, params)

@router.get("/{team_id}", response_model=TeamOut)
def get_team(team_id: int, db: Session = Depends(get_db)):
    return get_team_or_404(team_id, db)

@router.post("", response_model=TeamOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_team(data: TeamIn, db: Session = Depends(get_db)):
    ensure_league_exists(data.league_id, db)
    team = Team(**data.model_dump())

    db.add(team)
    db.commit()
    db.refresh(team)

    return team

@router.put("/{team_id}", response_model=TeamOut, dependencies=[Depends(require_admin)])
def update_team(team_id: int, data: TeamIn, db: Session = Depends(get_db)):
    team = get_team_or_404(team_id, db)
    ensure_league_exists(data.league_id, db)

    for key, value in data.model_dump().items():
        setattr(team, key, value)

    db.commit()
    db.refresh(team)

    return team

@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_team(team_id: int, db: Session = Depends(get_db)):
    team = get_team_or_404(team_id, db)

    db.delete(team)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/{team_id}/players", response_model=list[PlayerOut])
def list_team_players(team_id: int, db: Session = Depends(get_db)):
    get_team_or_404(team_id, db)

    query = (
        select(Player)
        .options(selectinload(Player.team))
        .where(Player.team_id == team_id)
        .order_by(Player.shirt_number)
    )
    return db.scalars(query).all()

@router.post(
    "/{team_id}/players",
    response_model=PlayerOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_admin)],
)
def create_team_player(team_id: int, data: PlayerCreate, db: Session = Depends(get_db)):
    get_team_or_404(team_id, db)
    ensure_shirt_number_free(db, team_id, data.shirt_number)

    player = Player(team_id=team_id, **data.model_dump())

    db.add(player)
    db.commit()
    db.refresh(player)

    return player
