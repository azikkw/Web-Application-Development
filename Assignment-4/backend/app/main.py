from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, Request, status
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .routers import auth, favorites, leagues, players, teams
from .seed import run_seed

@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        run_seed(db)
    yield

app = FastAPI(
    title=settings.app_name,
    description=(
        "Football leagues, teams and players with JWT authentication.\n\n"
        "Reading is public. Favorites need a logged-in user. "
        "Creating, updating and deleting leagues, teams and players needs an admin.\n\n"
        "To call protected endpoints here: log in with `POST /api/auth/login`, "
        "copy `access_token`, press **Authorize** and paste it."
    ),
    version="2.0.0",
    lifespan=lifespan,
)

@app.exception_handler(IntegrityError)
async def integrity_error_handler(_request: Request, _exc: IntegrityError):
    # Safety net for races that slip past the explicit checks in the routers.
    return JSONResponse(status_code=status.HTTP_409_CONFLICT, content={"detail": "Conflict with existing data"})

@app.get("/api/health", tags=["Health"])
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}

app.include_router(auth.router)
app.include_router(leagues.router)
app.include_router(teams.router)
app.include_router(players.router)
app.include_router(favorites.router)
