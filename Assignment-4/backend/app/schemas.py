from math import ceil
from typing import Generic, Literal, TypeVar
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

Position = Literal["GK", "DF", "MF", "FW"]
Role = Literal["user", "admin"]

T = TypeVar("T")

class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    size: int
    pages: int

    @classmethod
    def build(cls, items: list, total: int, page: int, size: int) -> "Page":
        return cls(items=items, total=total, page=page, size=size, pages=ceil(total / size) if total else 0)

def _strip(value):
    return value.strip() if isinstance(value, str) else value


class RegisterIn(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    strip_text = field_validator("full_name", mode="before")(_strip)

    @field_validator("email")
    @classmethod
    def lower_email(cls, value: str) -> str:
        return value.lower()

class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def lower_email(cls, value: str) -> str:
        return value.lower()

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: Role

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserOut


class LeagueIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    country: str = Field(min_length=1, max_length=100)

    strip_text = field_validator("name", "country", mode="before")(_strip)

class LeagueOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    country: str


class TeamIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    city: str = Field(min_length=1, max_length=100)
    founded_year: int | None = Field(default=None, ge=1800, le=2100)
    league_id: int = Field(ge=1)

    strip_text = field_validator("name", "city", mode="before")(_strip)

class TeamOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    city: str
    founded_year: int | None
    league_id: int
    league_name: str


class PlayerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    position: Position
    age: int = Field(ge=15, le=50)
    shirt_number: int = Field(ge=1, le=99)

    strip_text = field_validator("name", mode="before")(_strip)

class PlayerUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    position: Position | None = None
    age: int | None = Field(default=None, ge=15, le=50)
    shirt_number: int | None = Field(default=None, ge=1, le=99)

    strip_text = field_validator("name", mode="before")(_strip)

class PlayerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    position: Position
    age: int
    shirt_number: int
    team_id: int
    team_name: str
