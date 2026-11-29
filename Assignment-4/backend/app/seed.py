import logging
from sqlalchemy import select
from sqlalchemy.orm import Session
from .config import settings
from .models import League, Player, Team, User
from .security import hash_password

log = logging.getLogger("uvicorn.error")

DEMO_DATA = [
    ("Premier League", "England", [
        ("Arsenal", "London", 1886, [
            ("David Raya", "GK", 31, 22), ("William Saliba", "DF", 25, 2),
            ("Martin Odegaard", "MF", 27, 8), ("Bukayo Saka", "FW", 25, 7),
        ]),
        ("Chelsea", "London", 1905, [
            ("Robert Sanchez", "GK", 29, 1), ("Enzo Fernandez", "MF", 25, 8), ("Cole Palmer", "MF", 24, 10),
        ]),
        ("Liverpool", "Liverpool", 1892, [
            ("Alisson Becker", "GK", 34, 1), ("Virgil van Dijk", "DF", 35, 4), ("Mohamed Salah", "FW", 34, 11),
        ]),
        ("Manchester City", "Manchester", 1880, [
            ("Ruben Dias", "DF", 29, 3), ("Phil Foden", "MF", 26, 47), ("Erling Haaland", "FW", 26, 9),
        ]),
    ]),
    ("La Liga", "Spain", [
        ("Real Madrid", "Madrid", 1902, [
            ("Thibaut Courtois", "GK", 34, 1), ("Jude Bellingham", "MF", 23, 5), ("Kylian Mbappe", "FW", 27, 10),
        ]),
        ("Barcelona", "Barcelona", 1899, [
            ("Pedri", "MF", 24, 8), ("Robert Lewandowski", "FW", 38, 9), ("Lamine Yamal", "FW", 19, 10),
        ]),
        ("Atletico Madrid", "Madrid", 1903, [
            ("Koke", "MF", 34, 6), ("Antoine Griezmann", "FW", 35, 7), ("Jan Oblak", "GK", 33, 13),
        ]),
    ]),
    ("Kazakhstan Premier League", "Kazakhstan", [
        ("Kairat", "Almaty", 1954, [
            ("Erkin Abdrakhmanov", "DF", 24, 4), ("Nurbol Zhaksybekov", "MF", 22, 8), ("Dastan Satpaev", "FW", 18, 9),
        ]),
        ("Astana", "Astana", 2009, [
            ("Marat Ospanov", "GK", 27, 1), ("Timur Kenzhebaev", "MF", 26, 10), ("Ruslan Iskakov", "FW", 23, 11),
        ]),
        ("Tobol", "Kostanay", 1967, [
            ("Ayan Bekov", "DF", 28, 5), ("Daulet Sarsenov", "MF", 25, 7), ("Azamat Nurlanov", "FW", 21, 17),
        ]),
    ]),
]

# Only creates ADMIN user if not exists
def seed_admin(db: Session) -> None:
    if db.scalar(select(User).where(User.email == settings.admin_email)) is not None:
        return

    db.add(User(
        email=settings.admin_email,
        full_name="Administrator",
        password_hash=hash_password(settings.admin_password),
        role="admin",
    ))
    db.commit()

# Seed demo leagues/teams/players only into an empty database (no leagues yet)
def seed_demo_data(db: Session) -> None:
    if db.scalar(select(League.id).limit(1)) is not None:
        return

    for league_name, country, teams in DEMO_DATA:
        league = League(name=league_name, country=country)
        for team_name, city, founded, players in teams:
            team = Team(name=team_name, city=city, founded_year=founded)
            team.players = [Player(name=n, position=p, age=a, shirt_number=s) for n, p, a, s in players]
            league.teams.append(team)
        db.add(league)

    db.commit()

def run_seed(db: Session) -> None:
    seed_admin(db)
    seed_demo_data(db)
