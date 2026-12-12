# PickUp

![Home page](screens/home.png)
![Game page](screens/game.png)

**PickUp** helps people get together for pickup football, basketball and volleyball.
Anyone can browse upcoming games in the city. A signed-up player takes a free spot in a game,
sees who else is coming and talks to them before the match. Someone who is short of players
organizes a game in a couple of clicks and lets others join.

* **Backend:** Python 3.12, FastAPI, SQLAlchemy 2 (ORM), PostgreSQL 16, JWT authentication, bcrypt
* **Frontend:** React 18, TypeScript, Vite, React Router, CSS Modules, ESLint + Prettier
* **Deployment:** Docker Compose with three services: `db`, `backend`, `frontend` (nginx)

## Contents

* [What guests and users can do](#what-guests-and-users-can-do)
* [How the requirements are covered](#how-the-requirements-are-covered)
* [Quick start](#quick-start)
* [Demo scenario](#demo-scenario)
* [Architecture](#architecture)
* [Data model](#data-model)
* [API reference](#api-reference)
* [Postman collection](#postman-collection)
* [Frontend](#frontend)
* [Project structure](#project-structure)
* [Development without Docker](#development-without-docker)

## What guests and users can do

There are no global roles and no admin account. A user's rights come from what they do:
whoever creates a game is its **organizer**, whoever joins it is a **player**, whoever adds a venue
owns that venue.

| Action | Guest | User | Player of the game | Organizer of the game |
|---|:---:|:---:|:---:|:---:|
| Browse, search, filter, sort games and venues | ✓ | ✓ | ✓ | ✓ |
| Open a game: time, place, price, free spots | ✓ | ✓ | ✓ | ✓ |
| See **who plays** and read the **discussion** | – | ✓ | ✓ | ✓ |
| Sign up, log in | ✓ | – | – | – |
| Organize a game (becomes its organizer and first player) | – | ✓ | ✓ | ✓ |
| Add a venue; edit / delete own venues | – | ✓ | ✓ | ✓ |
| Join a game | – | ✓ | – | – |
| Leave a game | – | – | ✓ | – |
| Write comments; edit / delete own comments | – | ✓ | ✓ | ✓ |
| Edit the game, close / reopen registration, cancel, delete | – | – | – | ✓ |
| Remove a player; delete any comment in the game | – | – | – | ✓ |
| "My games", profile, change password, delete account, log out | – | ✓ | ✓ | ✓ |

Business rules enforced by the API:

* a game can be joined only if it is open, has free spots and has not started (otherwise `409`);
* nobody joins the same game twice (`409`); the organizer cannot leave their own game (`409`);
* capacity cannot drop below the number of players already in (`409`);
* a game that started or was cancelled cannot be edited (`409`); a cancelled game stays cancelled;
* a venue with games cannot be deleted (`409`);
* only the organizer manages a game, only the author edits a comment, only the owner manages a venue (`403`).

## How the requirements are covered

| Requirement | Where |
|---|---|
| Client-side frontend, REST API, relational database | `frontend/` (React SPA), `backend/` (FastAPI), PostgreSQL |
| ≥ 3 models with meaningful relationships, ORM | 5 SQLAlchemy models: User, Venue, Game, Participation, Comment ([data model](#data-model)) |
| ≥ 12 meaningful endpoints, CRUD and related data | 27 endpoints, every one is used by the frontend ([API reference](#api-reference)) |
| Validation, status codes, error handling | Pydantic validation (`422` per field), `400 / 401 / 403 / 404 / 409`, one error format `{"detail": ...}`; the frontend shows field errors under inputs and other errors in banners and toasts |
| Signup, login, logout, protected routes and endpoints, permissions | JWT auth; **logout revokes the token on the server**; protected endpoints return `401`, ownership rules return `403`; protected pages redirect guests to login and back |
| Guests and users see and do different things | [table above](#what-guests-and-users-can-do): guests browse, users play, organize, discuss, manage their account |
| Filtering, search, sorting, pagination via query params | `GET /api/games`, `GET /api/venues`, `GET /api/users/me/games`, `GET /api/games/{id}/comments` |
| Frontend: view, create, edit, delete | Games, venues, comments, participation and the account itself |
| API services separated from UI | All HTTP calls live in `frontend/src/api/*.api.ts`; components never call `fetch` |
| Routes and query params survive a reload | Every filter, sort, tab and page is in the URL (`/games?sport=football&sort=cheapest&page=2`); the session is restored from the saved token |
| API documentation and Postman collection | This README, Swagger at `/docs`, `postman/pickup.postman_collection.json` (72 requests, 142 checks) |
| No secrets in the repository, no demo accounts | All configuration comes from `.env` (ignored by git); users register themselves; nothing is hard-coded in the frontend |
| Docker | `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile` (multi-stage build → nginx) |

## Quick start

Requirements: Docker with Docker Compose.

1. Create the environment file and **replace every value**.
2. Build and start:

   ```
   docker compose up --build
   ```

3. Open:

   | What | URL |
   |---|---|
   | Web app | http://localhost:<APP_PORT> |
   | Swagger UI | http://localhost:<APP_PORT>/docs |
   | API | http://localhost:<APP_PORT>/api/... |

The database starts empty: create an account in the app and add the first venue and game
(or run the Postman collection, which creates its own users and data and cleans up after itself).

## Project structure

```
Endterm Project/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py              app, tables on startup, health, IntegrityError → 409
│       ├── core/                config (env), database, security (bcrypt, JWT)
│       ├── models/              User, Venue, Game, Participation, Comment, enums, computed counts
│       ├── schemas/             request / response models with validation
│       ├── routers/             auth, users (my account), venues, games (+ players), comments
│       ├── services/            game_rules (business rules), serializers
│       ├── deps.py              get_current_user (401), get_optional_user
│       ├── errors.py            field-level 422 errors
│       └── pagination.py        page / size parameters
├── frontend/
│   ├── Dockerfile               node build stage → nginx
│   ├── nginx.conf               static files, /api and /docs proxy, SPA fallback
│   ├── eslint.config.js, .prettierrc.json, package.json, vite.config.ts
│   └── src/
│       ├── main.tsx, app.tsx    entry, providers, routes
│       ├── api/                 http-client + auth, users, venues, games, comments
│       ├── components/          alert, avatar, badge, capacity-bar, confirm-dialog, modal, pagination, …
│       ├── constants/           routes, game, venue, user, pagination, storage
│       ├── contexts/            auth, toast
│       ├── guards/              require-auth, guest-only
│       ├── helpers/             api-error, game, label, token, user
│       ├── hooks/               use-fetch, use-query-params, use-form-submit, use-debounce, …
│       ├── pages/               home, games, game-detail, game-create, game-edit, venues, venue-detail,
│       │                        my-games, profile, login, register, not-found
│       ├── styles/              global.css, common.css
│       ├── types/               page, user, venue, game, comment
│       ├── utils/               class-names, date, query-string, storage, validation
│       └── widgets/             app-layout, game-card, game-filters, game-form, game-actions,
│                                game-participants, game-comments, venue-card, venue-form,
│                                profile-form, password-form, delete-account
└── postman/
    └── pickup.postman_collection.json
```

### Environment variables

| Variable | Used by | Description |
|---|---|---|
| `APP_NAME` | backend | Name shown in Swagger |
| `APP_PORT` | compose | Host port of the app |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | db, backend | Database name and credentials |
| `JWT_SECRET` | backend | Secret for signing tokens, **at least 32 characters**; the backend refuses to start otherwise |
| `JWT_EXPIRE_MINUTES` | backend | Token lifetime in minutes |

PostgreSQL applies `POSTGRES_*` only when its volume is created; after changing them run `docker compose down -v` (this deletes the data).

### Useful commands

```
docker compose up --build -d     # start in the background
docker compose ps                # services and their health
docker compose logs -f backend   # backend logs
docker compose down              # stop, keep the data
docker compose down -v           # stop and delete the database volume
```

## Demo scenario

1. **As a guest**, open the app. The home page shows the next games with free spots.
   Open **Find games**: filter by sport and date, sort by price, go to page 2, then reload the
   page — filters, sorting and page stay. Open a game: players and discussion are hidden behind
   "Log in".
2. **Sign up** as the first user. Open **Venues → Add venue**, then **Organize a game here**.
   You are the organizer and the first player.
3. **Log out.** The old token no longer works (try it in Postman: `401`).
4. **Sign up as a second user**, open the game and **Join**. Write a comment, edit it.
   Open **My games** → "Games I've joined".
5. **Log back in as the organizer**: remove the player, close and reopen registration,
   edit the game (try a capacity below the number of players), cancel it.
6. **Profile**: update your bio, change the password (a wrong current password is reported under
   the field), delete the account (password required).
7. Errors to show: an empty form, a game in the past, joining a full or closed game, deleting a
   venue that has games, `/games/999999`, a page that does not exist, stopping the backend
   (`docker compose stop backend`) and reloading a page.

## Architecture

```
 browser ──► frontend (nginx :80, published as APP_PORT)
               ├── /            React app (static files built by Vite)
               ├── /api/*  ──►  backend (FastAPI :8000) ──► db (PostgreSQL :5432)
               └── /docs   ──►  Swagger UI of the backend
```

* Only the frontend publishes a port; the backend and the database are reachable only inside Docker networks.
* `db` is on `backend_net` only, so the frontend container cannot reach the database.
* nginx proxies `/api` to the backend, so the browser talks to one origin and no CORS is needed.
* Start order: `db` (pg_isready) → `backend` (`GET /api/health`) → `frontend`.

### Authentication

* Passwords are stored as bcrypt hashes.
* Login and registration return a JWT (HS256, signed with `JWT_SECRET`, lifetime `JWT_EXPIRE_MINUTES`).
  The frontend keeps it in `localStorage` and sends `Authorization: Bearer <token>`.
* Every token carries the user's `token_version`. **Logout** and **password change** increase the version,
  so all earlier tokens stop working immediately (`401`), not only when they expire.
  A password change returns a new token for the current session.
* When a logged-in user's request returns `401`, the frontend logs them out and opens the login page
  with "Your session has ended".

## Data model

| Model | Fields | Relationships |
|---|---|---|
| **User** | `id`, `email` (unique), `full_name`, `password_hash`, `skill_level`, `bio`, `token_version`, `created_at` | organizes many Games; has many Participations, Comments; added many Venues |
| **Venue** | `id`, `name`, `address`, `district`, `surface`, `description`, `created_by_id`, `created_at` | added by a User (kept if the user is deleted); has many Games |
| **Game** | `id`, `title`, `sport`, `level`, `starts_at`, `duration_minutes`, `capacity`, `price`, `description`, `status`, `venue_id`, `organizer_id`, `created_at`, `updated_at` | at a Venue; organized by a User; many players through Participation; has many Comments |
| **Participation** | `id`, `game_id`, `user_id`, `joined_at` (unique per game and user) | many-to-many link User ↔ Game |
| **Comment** | `id`, `game_id`, `author_id`, `text`, `created_at`, `updated_at` | belongs to a Game and a User |

`players_count` of a game and `upcoming_games_count` of a venue are computed in SQL, so they can be
used for filtering ("only with free spots") and sorting ("most spots left", "busiest venues").

Enumerations: `sport` = football, basketball, volleyball · `level` = any, beginner, intermediate, advanced ·
`skill_level` = beginner, intermediate, advanced · `status` = open, closed, cancelled ·
`surface` = grass, artificial, indoor, hard_court, sand.

Deleting a user deletes the games they organize (with their players and comments), their
participations and comments; venues they added stay with `created_by = null`.

## API reference

Base URL: `http://localhost:3000/api`. Interactive docs: `/docs`.

**Auth** column: *public* — no token; *optional* — works without a token, with a token the answer
also says what the user can do (`is_joined`, `is_organizer`, `is_owner`); *user* — a valid token is required.

### Auth

| Method | URL | Auth | Body | Responses |
|---|---|---|---|---|
| POST | `/auth/register` | public | RegisterIn | `201` TokenOut (logged in right away), `409` email taken, `422` |
| POST | `/auth/login` | public | LoginIn | `200` TokenOut, `401` wrong email or password, `422` |
| POST | `/auth/logout` | user | – | `204`; the token is revoked |
| GET | `/auth/me` | user | – | `200` UserOut, `401` |

```jsonc
// RegisterIn: email; full_name 2–100; password 8–128; skill_level optional (default "beginner")
{ "email": "test@example.com", "full_name": "Test User", "password": "password123", "skill_level": "intermediate" }

// LoginIn
{ "email": "test@example.com", "password": "password123" }

// TokenOut
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "id": 1, "email": "test@example.com", "full_name": "Test User",
            "skill_level": "intermediate", "bio": null, "created_at": "2026-12-12T13:00:00Z" }
}
```

### My account

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| PATCH | `/users/me` | user | ProfileUpdate | `200` UserOut, `401`, `422` |
| PUT | `/users/me/password` | user | PasswordChange | `200` TokenOut (new token, other sessions logged out), `401`, `422` (wrong current password is reported on `current_password`) |
| DELETE | `/users/me` | user | `{ "password": "..." }` | `204`, `401`, `422` (wrong password on `password`) |
| GET | `/users/me/games` | user | `role` = `player` (joined) \| `organizer`; `when` = `upcoming` \| `past`; `page`, `size` | `200` Page of GameOut, `401` |

```jsonc
// ProfileUpdate: only sent fields change; "bio": null clears the bio
{ "full_name": "Test User", "skill_level": "advanced", "bio": "Left winger" }

// PasswordChange: new_password 8–128 and different from the current one
{ "current_password": "password123", "new_password": "password456" }
```

### Venues

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| GET | `/venues` | optional | `search` (name, address, district), `surface`, `sort` = `name` \| `created_at` \| `upcoming_games`, `order` = `asc` \| `desc`, `page`, `size` | `200` Page of VenueOut, `422` |
| GET | `/venues/{id}` | optional | – | `200` VenueOut, `404` |
| POST | `/venues` | user | VenueIn | `201` VenueOut, `401`, `422` |
| PUT | `/venues/{id}` | user (owner) | VenueIn | `200` VenueOut, `401`, `403`, `404`, `422` |
| DELETE | `/venues/{id}` | user (owner) | – | `204`, `401`, `403`, `404`, `409` the venue has games |
| GET | `/venues/{id}/games` | optional | – | `200` list of GameOut: upcoming, not cancelled, soonest first; `404` |

```jsonc
// VenueIn: name 2–120, address 3–200, district 2–80, surface, description ≤ 500 (optional)
{ "name": "Central Stadium, pitch 2", "address": "Abay ave 48", "district": "Almaly",
  "surface": "artificial", "description": "Floodlights, changing rooms" }

// VenueOut
{ "id": 1, "name": "Central Stadium, pitch 2", "address": "Abay ave 48", "district": "Almaly",
  "surface": "artificial", "description": "Floodlights, changing rooms",
  "created_by": { "id": 1, "full_name": "Test User", "skill_level": "intermediate" },
  "upcoming_games_count": 3, "is_owner": false, "created_at": "2026-12-12T13:05:00Z" }
```

### Games

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| GET | `/games` | optional | see filters below | `200` Page of GameOut, `400` bad date range, `422` |
| GET | `/games/{id}` | optional | – | `200` GameOut, `404` |
| POST | `/games` | user | GameCreate | `201` GameOut (the creator is the organizer and the first player), `401`, `404` venue, `422` |
| PATCH | `/games/{id}` | user (organizer) | GameUpdate | `200` GameOut, `401`, `403`, `404`, `409` (started, cancelled, capacity below players), `422` |
| DELETE | `/games/{id}` | user (organizer) | – | `204`, `401`, `403`, `404` |

Filters of `GET /games` (all optional, combine freely):

| Parameter | Meaning |
|---|---|
| `search` | part of the title, venue name or district |
| `sport` | `football` \| `basketball` \| `volleyball` |
| `level` | `any` \| `beginner` \| `intermediate` \| `advanced` |
| `venue_id` | games at one venue |
| `status` | `open` \| `closed` \| `cancelled`; without it cancelled games are hidden |
| `when` | `upcoming` (default) \| `past` \| `all` |
| `starts_after`, `starts_before` | ISO date-time with time zone |
| `available` | `true`: only open games with free spots |
| `sort` | `starts_at` (default) \| `price` \| `spots_left` \| `created_at` |
| `order` | `asc` (default) \| `desc` |
| `page`, `size` | page from 1; size 1–100 (default 10) |

Example: `GET /api/games?sport=football&available=true&sort=price&order=asc&page=1&size=12`

```jsonc
// GameCreate: title 3–120; starts_at in the future, with time zone; duration 30–240;
// capacity 2–30 players in total (the organizer included); price 0–100000 (0 = free); description ≤ 1000
{ "title": "Evening 5x5", "sport": "football", "level": "any",
  "starts_at": "2026-12-15T14:00:00Z", "duration_minutes": 90, "capacity": 10, "price": 1500,
  "description": "Bring dark and light shirts.", "venue_id": 1 }

// GameUpdate: any GameCreate fields (only sent ones change), plus
// "status": "closed" (stop registration) | "open" (reopen) | "cancelled" (final)
{ "capacity": 12, "price": 1200 }

// GameOut
{ "id": 7, "title": "Evening 5x5", "sport": "football", "level": "any",
  "starts_at": "2026-12-15T14:00:00Z", "duration_minutes": 90, "capacity": 10, "price": 1500,
  "description": "Bring dark and light shirts.", "status": "open",
  "players_count": 4, "spots_left": 6, "is_past": false,
  "venue": { "id": 1, "name": "Central Stadium, pitch 2", "address": "Abay ave 48", "district": "Almaly" },
  "organizer": { "id": 1, "full_name": "Test User", "skill_level": "intermediate" },
  "is_joined": false, "is_organizer": false, "created_at": "2026-12-12T13:10:00Z" }
```

### Players of a game

| Method | URL | Auth | Responses |
|---|---|---|---|
| GET | `/games/{id}/participants` | user | `200` list of `{ user, joined_at, is_organizer }` in joining order, `401`, `404` |
| POST | `/games/{id}/participants` | user | `201` updated GameOut (joined), `401`, `404`, `409` (cancelled, started, closed, full, already in) |
| DELETE | `/games/{id}/participants/{user_id}` | user | `200` updated GameOut. Own id = leave; another id = organizer removes a player. `401`, `403`, `404`, `409` (the organizer cannot leave or be removed; the game started) |

### Discussion

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| GET | `/games/{id}/comments` | user | `order` = `desc` (newest first, default) \| `asc`, `page`, `size` | `200` Page of CommentOut, `401`, `404` |
| POST | `/games/{id}/comments` | user | `{ "text": "..." }` (1–1000, trimmed) | `201` CommentOut, `401`, `404`, `422` |
| PATCH | `/comments/{id}` | user (author) | `{ "text": "..." }` | `200` CommentOut, `401`, `403`, `404`, `422` |
| DELETE | `/comments/{id}` | user (author or game organizer) | – | `204`, `401`, `403`, `404` |

```jsonc
// CommentOut
{ "id": 3, "text": "I can bring a ball",
  "author": { "id": 2, "full_name": "Bekzat Player", "skill_level": "beginner" },
  "created_at": "2026-12-12T13:20:00Z", "updated_at": null,
  "is_author": true, "can_delete": true }
```

### Health

| Method | URL | Auth | Responses |
|---|---|---|---|
| GET | `/health` | public | `200 {"status": "ok"}` when the database answers (used by the Docker health check) |

### Pagination and errors

Lists with `page` / `size` return:

```json
{ "items": [], "total": 31, "page": 2, "size": 12, "pages": 3 }
```

Errors always have the shape `{"detail": ...}`:

| Status | When |
|---|---|
| `400` | inconsistent query parameters (`starts_after` later than `starts_before`) |
| `401` | missing, invalid, expired or revoked token; wrong email or password |
| `403` | logged in, but not the organizer / owner / author |
| `404` | the game, venue, comment or player does not exist |
| `409` | a business rule: taken email, full / closed / started / cancelled game, already joined, organizer leaving, capacity below players, venue with games |
| `422` | validation failed; `detail` is a list with one entry per field |

```json
{ "detail": [ { "loc": ["body", "capacity"], "msg": "Input should be less than or equal to 30", "type": "less_than_equal" } ] }
```

## Postman collection

1. Import `postman/pickup.postman_collection.json`.
2. If your `APP_PORT` is not `3000`, change the collection variable `base_url`.
3. Run the collection top to bottom (the Collection Runner works).

72 requests in 9 folders: health, auth, my account, venues, games, players, discussion,
cancel and delete, logout and account deletion. The collection registers an organizer and a
player with unique emails, saves tokens and ids into variables, checks the status code of every
request and the body of most, and deletes everything it created at the end — it can be run again
on the same database. Every error code of the API is covered.

## Frontend

| Page | URL | Access |
|---|---|---|
| Home: next games with free spots, totals | `/` | everyone |
| Find games: search, sport, level, dates, upcoming / past, free spots only, sorting, pagination | `/games` | everyone |
| Game: details, join / leave, organizer actions; players and discussion for users | `/games/:id` | everyone (more for users) |
| Organize a game (`?venue=ID` preselects the venue) | `/games/new` | users |
| Edit a game | `/games/:id/edit` | the organizer |
| Venues: search, surface, sorting, pagination, add | `/venues` | everyone |
| Venue: details, upcoming games, edit / delete for the owner | `/venues/:id` | everyone |
| My games: joined / organized × upcoming / past | `/my-games` | users |
| Profile: details, password, delete account | `/profile` | users |
| Log in, sign up | `/login`, `/register` | guests |

* **API layer:** `src/api/http-client.api.ts` is the only place with `fetch`. It adds the token,
  turns network failures, proxy errors and API errors into an `ApiError`, maps `422` lists to
  `{ field: message }` and reports `401` of a logged-in user to the auth context. One file per
  resource (`games.api.ts`, `venues.api.ts`, …) on top of it.
* **State in the URL:** filters, sorting, tabs and the page are query parameters (`useQueryParams`),
  so a reload, a bookmark or a shared link shows the same view. The session is restored on reload
  from the saved token.
* **Protected routes:** `RequireAuth` sends guests to the login page and back to the same URL
  after logging in; `GuestOnly` sends logged-in users away from login / sign-up.
* **Error handling:** client-side validation mirrors the API limits; server field errors appear
  under the inputs; other errors appear in a banner (with "Try again" for network and server
  errors) or a toast; destructive actions ask for confirmation.

### Code conventions

* Folders by responsibility: `pages/`, `widgets/` (large blocks with their own components, hooks
  and helpers), `components/` (shared UI), `guards/`, `contexts/`, `hooks/`, `api/`, `helpers/`
  (domain-aware utilities), `utils/` (generic utilities), `types/`, `constants/`, `styles/`.
* Kebab-case file names with a type suffix: `games.page.tsx`, `game-card.widget.tsx`,
  `modal.component.tsx`, `use-fetch.hook.ts`, `games.api.ts`, `game.helper.ts`, `date.util.ts`.
  Every page, widget, component and guard has its own folder with an `index.ts` public API.
* Arrow functions with explicit return types; components typed with `FC`; props and types wrapped
  in `Readonly<{ ... }>`; `memo` for shared components and widgets, `useCallback` / `useMemo` for
  handlers and derived values; constants in `UPPER_SNAKE_CASE`; braces after every `if`.
* CSS Modules next to each component; `styles/global.css` holds tokens and base styles,
  `styles/common.css` holds shared classes (buttons, panels, form layout).
* ESLint (recommended rules + `curly`, `func-style`, `prefer-arrow-callback`,
  `explicit-function-return-type`) and Prettier (`tabWidth: 4`, `singleQuote: true`):

  ```
  npm run lint
  npm run format:check
  ```
