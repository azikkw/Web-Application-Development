# Football Hub

![Home page](screens/home-page.png)
![Teams list page](screens/teams-list.png)

A complete containerized web application built on top of the Football REST API from HW3.

* **Backend:** Python 3.12, FastAPI, SQLAlchemy 2 (ORM), JWT authentication, bcrypt password hashing
* **Database:** PostgreSQL 16
* **Frontend:** React 18 + TypeScript + Vite, served by nginx
* **Deployment:** Docker + Docker Compose, three separate services

## How the requirements are covered

| Requirement | Where |
|---|---|
| Authentication and authorization | Register / login / me endpoints, JWT tokens, roles `user` and `admin` (`backend/app/routers/auth.py`, `security.py`, `deps.py`) |
| Permissions for protected operations | Reading is public, favorites need a logged-in user, creating / updating / deleting leagues, teams and players needs an admin. `401` without a valid token, `403` without permission |
| Filtering, search, pagination | `GET /api/leagues`, `/api/teams`, `/api/players` accept `search`, filters and `page` / `size`, and return `{items, total, page, size, pages}` |
| Frontend integrated with the API | `frontend/`: React app with lists, filters, pagination, team page, login / registration, favorites and admin forms |
| API requests and errors on the frontend | `frontend/src/api/http-client.api.ts` adds the token and turns every failure into a readable message; forms show `422` errors next to the fields; expired sessions go to the login page; network and server errors show a banner with *Try again* |
| Backend and database as separate services | `docker-compose.yml`: `db`, `backend`, `frontend` |
| Docker and Docker Compose | `backend/Dockerfile`, `frontend/Dockerfile` (multi-stage: Node build → nginx), `docker-compose.yml` |
| Environment variables | All settings and secrets come from `.env` (template: `.env.example`); the backend refuses to start without the required ones |
| Running through Docker Compose | `docker compose up --build`, see the demo scenario below |

## Architecture

```
 browser ──► frontend (nginx :80, published as APP_PORT)
               ├── /            React app (static files)
               ├── /api/*  ──►  backend (FastAPI :8000) ──► db (PostgreSQL :5432)
               └── /docs   ──►  backend Swagger UI
```

* Only the frontend publishes a port. The backend and the database are reachable only inside the Docker networks.
* `db` is on the `backend_net` network only, so the frontend container cannot reach the database.
* Because nginx proxies `/api` to the backend, the browser talks to a single address and no CORS setup is needed.
* Start order is enforced with health checks: `db` (pg_isready) → `backend` (`GET /api/health`) → `frontend`.

## Quick start

1. Copy the environment template and change the values:

   ```
   cp .env.example .env
   ```

   On Windows PowerShell: `Copy-Item .env.example .env`

2. Build and start everything:

   ```
   docker compose up --build
   ```

3. Open:

   | What | URL |
   |---|---|
   | Web app | http://localhost:3000 |
   | Swagger UI | http://localhost:3000/docs |
   | API | http://localhost:3000/api/... |

   (`3000` is the default `APP_PORT`.)

On the first start the backend creates the tables, the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`, and, if `SEED_DEMO_DATA=true`, demo data: 3 leagues, 10 teams and 31 players. The demo rosters are illustrative and may not match real-life transfers.

### Useful commands

```
docker compose up --build -d     # start in the background
docker compose ps                # status and health of the services
docker compose logs -f backend   # backend logs
docker compose down              # stop, keep the database
docker compose down -v           # stop and DELETE the database volume
```

## Demo scenario

1. **Guest.** Open http://localhost:3000. The home page shows totals. Open *Teams*: search "madrid", filter by league. Open *Players*: filter by position or age and move between pages. Open a team to see its squad. There are no edit buttons and no stars.
2. **Registration.** Click *Sign up* and create an account. You are logged in as a `user`. On *Teams* click ☆ to follow a couple of teams, then open *My teams*.
3. **Permissions.** A regular user still sees no edit or delete buttons. In Postman or Swagger, `POST /api/leagues` with the user's token returns `403`, and without a token it returns `401`.
4. **Admin.** Log out and log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Create a league, a team in it and a player on the team page; edit and delete them.
5. **Error handling.**
   * Submit an empty form: errors appear under the fields.
   * Add a player with a shirt number that is already taken: the form shows the `409` message from the API.
   * *Players* with *Age from* 30 and *Age to* 21: the `400` message is shown above the table.
   * Open http://localhost:3000/teams/99999: the page shows *Not found*.
   * `docker compose stop backend`, then reload a page: a *Server error* banner with *Try again* appears. `docker compose start backend` and press *Try again*.
   * Session expiry: with a logged-in user, change the `football-hub.token` value in the browser's local storage and do any action. You are sent to the login page with *Your session has expired*.

## Roles and permissions

| Action | Guest | User | Admin |
|---|:---:|:---:|:---:|
| View, search, filter leagues / teams / players | ✓ | ✓ | ✓ |
| Register, log in | ✓ | – | – |
| See own profile (`/api/auth/me`) | – | ✓ | ✓ |
| Follow / unfollow teams, see own favorites | – | ✓ | ✓ |
| Create, update, delete leagues, teams, players | – | – | ✓ |

* Registration always creates a `user`. The only admin is the account from the environment variables.
* Passwords are stored as bcrypt hashes. Tokens are HS256 JWTs signed with `JWT_SECRET` and expire after `JWT_EXPIRE_MINUTES`.
* Protected requests send the header `Authorization: Bearer <access_token>`.

## Environment variables

| Variable | Used by | Description |
|---|---|---|
| `APP_NAME` | backend | Title shown in Swagger |
| `APP_PORT` | compose | Host port of the web app (default in the template: `3000`) |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | db, backend | Database name and credentials |
| `JWT_SECRET` | backend | Secret key for signing tokens; use a long random string |
| `JWT_EXPIRE_MINUTES` | backend | Token lifetime in minutes (default `60`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | backend | Admin account created on the first start |
| `SEED_DEMO_DATA` | backend | `true` inserts demo data into an empty database |

`.env` is listed in `.gitignore`; only `.env.example` is committed.

## Data model

| Model | Fields | Relationships |
|---|---|---|
| **League** | `id`, `name`, `country` | has many Teams |
| **Team** | `id`, `name`, `city`, `founded_year`, `league_id` | belongs to League, has many Players |
| **Player** | `id`, `name`, `position`, `age`, `shirt_number`, `team_id` | belongs to Team; `shirt_number` is unique within a team |
| **User** | `id`, `email` (unique), `full_name`, `password_hash`, `role`, `created_at` | has many Favorites |
| **Favorite** | `id`, `user_id`, `team_id`, `created_at` | many-to-many link User ↔ Team, unique per pair |

Deleting a league deletes its teams; deleting a team deletes its players and the favorites that point to it.

## API reference

Base URL: `http://localhost:3000/api` (through nginx). Interactive documentation: `/docs`.

Auth column: **public** — no token; **user** — any logged-in user; **admin** — admin token.

### Auth

| Method | URL | Auth | Body | Responses |
|---|---|---|---|---|
| POST | `/auth/register` | public | RegisterIn | `201` UserOut, `409` email taken, `422` |
| POST | `/auth/login` | public | LoginIn | `200` TokenOut, `401` wrong email or password, `422` |
| GET | `/auth/me` | user | – | `200` UserOut, `401` |

**RegisterIn**: `email` valid email (stored lowercase), `full_name` 1–255 chars, `password` 8–128 chars

```json
{ "email": "fan@example.com", "full_name": "Azat", "password": "password123" }
```

**LoginIn**

```json
{ "email": "fan@example.com", "password": "password123" }
```

**TokenOut**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "id": 2, "email": "fan@example.com", "full_name": "Azat", "role": "user" }
}
```

**UserOut**: `{ "id": 2, "email": "fan@example.com", "full_name": "Azat", "role": "user" }`

### Leagues

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| GET | `/leagues` | public | `search`, `country`, `page`, `size` | `200` Page of LeagueOut, `422` |
| GET | `/leagues/{id}` | public | – | `200` LeagueOut, `404` |
| POST | `/leagues` | admin | LeagueIn | `201` LeagueOut, `401`, `403`, `422` |
| PUT | `/leagues/{id}` | admin | LeagueIn | `200` LeagueOut, `401`, `403`, `404`, `422` |
| DELETE | `/leagues/{id}` | admin | – | `204`, `401`, `403`, `404` |
| GET | `/leagues/{id}/teams` | public | – | `200` list of TeamOut, `404` |

* `search`: part of the name, case-insensitive. `country`: exact country, case-insensitive.
* **LeagueIn**: `name` 1–255 chars, `country` 1–100 chars, e.g. `{ "name": "Serie A", "country": "Italy" }`
* **LeagueOut**: `{ "id": 4, "name": "Serie A", "country": "Italy" }`

### Teams

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| GET | `/teams` | public | `search`, `league_id`, `page`, `size` | `200` Page of TeamOut, `422` |
| GET | `/teams/{id}` | public | – | `200` TeamOut, `404` |
| POST | `/teams` | admin | TeamIn | `201` TeamOut, `401`, `403`, `404` league, `422` |
| PUT | `/teams/{id}` | admin | TeamIn | `200` TeamOut, `401`, `403`, `404`, `422` |
| DELETE | `/teams/{id}` | admin | – | `204`, `401`, `403`, `404` |
| GET | `/teams/{id}/players` | public | – | `200` list of PlayerOut (sorted by shirt number), `404` |
| POST | `/teams/{id}/players` | admin | PlayerCreate | `201` PlayerOut, `401`, `403`, `404`, `409` shirt number taken, `422` |

* `search`: part of the team name **or** city.
* **TeamIn**: `name` 1–255, `city` 1–100, `founded_year` optional 1800–2100, `league_id` existing league

  ```json
  { "name": "Juventus", "city": "Turin", "founded_year": 1897, "league_id": 4 }
  ```

* **TeamOut**: TeamIn + `id` and `league_name`

  ```json
  { "id": 11, "name": "Juventus", "city": "Turin", "founded_year": 1897, "league_id": 4, "league_name": "Serie A" }
  ```

### Players

| Method | URL | Auth | Parameters / body | Responses |
|---|---|---|---|---|
| GET | `/players` | public | `search`, `team_id`, `league_id`, `position`, `min_age`, `max_age`, `page`, `size` | `200` Page of PlayerOut, `400` min_age > max_age, `422` |
| GET | `/players/{id}` | public | – | `200` PlayerOut, `404` |
| PATCH | `/players/{id}` | admin | PlayerUpdate | `200` PlayerOut, `401`, `403`, `404`, `409`, `422` |
| DELETE | `/players/{id}` | admin | – | `204`, `401`, `403`, `404` |

* `position`: one of `GK`, `DF`, `MF`, `FW`. `min_age` / `max_age`: 15–50.
* **PlayerCreate** (used by `POST /teams/{id}/players`): `name` 1–255, `position`, `age` 15–50, `shirt_number` 1–99

  ```json
  { "name": "Dusan Vlahovic", "position": "FW", "age": 26, "shirt_number": 9 }
  ```

* **PlayerUpdate**: the same fields, all optional; only the sent fields change, e.g. `{ "age": 27 }`
* **PlayerOut**

  ```json
  { "id": 32, "name": "Dusan Vlahovic", "position": "FW", "age": 26, "shirt_number": 9, "team_id": 11, "team_name": "Juventus" }
  ```

### Favorites (current user)

| Method | URL | Auth | Responses |
|---|---|---|---|
| GET | `/me/favorites` | user | `200` list of TeamOut (newest first), `401` |
| POST | `/me/favorites/{team_id}` | user | `201` TeamOut, `401`, `404` team, `409` already followed |
| DELETE | `/me/favorites/{team_id}` | user | `204`, `401`, `404` not followed |

### Health

| Method | URL | Auth | Responses |
|---|---|---|---|
| GET | `/health` | public | `200` `{ "status": "ok" }` when the database answers; used by the Docker health check |

### Pagination

Every list with `page` / `size` returns:

```json
{ "items": [ ... ], "total": 31, "page": 2, "size": 10, "pages": 4 }
```

`page` starts at 1 (default 1); `size` is 1–100 (default 10). Example:

```
GET /api/players?league_id=1&position=FW&min_age=20&max_age=30&page=1&size=5
```

### Errors

| Status | When |
|---|---|
| `400` | Inconsistent query parameters (`min_age` > `max_age`) |
| `401` | Missing, invalid or expired token; wrong email or password |
| `403` | Logged in, but the action needs an admin |
| `404` | The resource (or the related league / team) does not exist |
| `409` | Email already registered, shirt number taken in the team, team already in favorites |
| `422` | Body or query validation failed |

The body is always `{"detail": "..."}`. For `422`, `detail` is a list with one entry per invalid field, for example:

```json
{ "detail": [ { "loc": ["body", "name"], "msg": "String should have at least 1 character", "type": "string_too_short" } ] }
```

## Frontend

| Page | URL | Access |
|---|---|---|
| Home with totals | `/` | everyone |
| Leagues: search, country filter, pagination, admin CRUD | `/leagues` | everyone |
| Teams: search, league filter, pagination, follow star, admin CRUD | `/teams` | everyone |
| Team page with squad, follow button, admin player CRUD | `/teams/:id` | everyone |
| Players: search, league / team / position / age filters, pagination, admin edit / delete | `/players` | everyone |
| My teams | `/favorites` | logged-in users (guests are redirected to login) |
| Log in, Sign up | `/login`, `/register` | guests |

How requests and errors are handled:

* `api/http-client.api.ts`: the single `fetch` wrapper. It adds `Authorization: Bearer <token>`, and every failure becomes an `ApiError` (`helpers/api-error.helper.ts`) with a readable message. Network failures and non-JSON proxy errors get their own messages, and `422` lists become a `{ field: message }` map.
* `contexts/auth.context.tsx`: stores the token in `localStorage` (`helpers/token.helper.ts`) and restores the session on reload with `/api/auth/me`. If a logged-in user's request returns `401`, it logs out and redirects to `/login` with an "expired" notice.
* Forms validate on the client first, then show server errors: field errors under the inputs, other errors (`404`, `409`, …) above the form.
* Lists show a spinner while loading and keep old data visible during updates. Errors appear in a banner, which offers *Try again* when the problem may be temporary (network or `5xx`). Successful actions and failed actions in tables show a toast.
* Filters and the current page are kept in the URL, so a filtered view survives a reload and can be shared.

## Project structure

```
Assignment-4/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py            app, startup (tables + seed), health, error handler
│       ├── config.py          settings from environment variables
│       ├── database.py        engine and session
│       ├── models.py          League, Team, Player, User, Favorite
│       ├── schemas.py         request / response models, Page
│       ├── security.py        bcrypt hashing, JWT create / decode
│       ├── deps.py            get_current_user (401), require_admin (403)
│       ├── pagination.py      page / size parameters and paginate()
│       ├── seed.py            admin account and demo data
│       └── routers/           auth, leagues, teams, players, favorites
├── frontend/
│   ├── Dockerfile             node build stage → nginx
│   ├── nginx.conf             static files + /api and /docs proxy
│   ├── package.json
│   └── src/                   see "Frontend architecture" above
│       ├── main.tsx           entry: global styles, router, toast and auth providers
│       ├── app.tsx            routes
│       ├── api/               http-client.api.ts, auth / leagues / teams / players / favorites .api.ts
│       ├── components/        alert, auth-card, empty-state, error-alert, favorite-button, filter-bar,
│       │                      filter-field, form-field, modal, page-header, pagination, position-badge,
│       │                      search-input, shirt-number, spinner, team-crest, toast-list
│       ├── constants/         routes, pagination, player, team, auth, storage
│       ├── contexts/          auth.context.tsx, toast.context.tsx
│       ├── guards/            require-auth/
│       ├── helpers/           api-error, position, team, token
│       ├── hooks/             use-fetch, use-favorites, use-form-submit, use-query-params,
│       │                      use-debounce, use-empty-page-fallback
│       ├── pages/             home, leagues, teams, team-detail, players, favorites, login, register, not-found
│       ├── styles/            global.css, common.css
│       ├── types/             user, league, team, player, page
│       ├── utils/             class-names, query-string, storage, validation
│       └── widgets/           app-layout/ (with components/main-nav, components/account-menu),
│                              league-form/, team-form/, player-form/
└── postman/
    └── postman_collection.json
```

## Postman

1. Import `postman/postman_collection.json`.
2. In the collection variables set `admin_password` to the `ADMIN_PASSWORD` from your `.env` (and `admin_email` and `base_url` if you changed them).
3. Make sure the application is running and run the collection top to bottom (Collection Runner works).

The collection has 43 requests in 8 folders: health, auth, leagues, teams, players, favorites, permissions and errors, cleanup. *Register user* generates a unique email, the login requests save `user_token` and `admin_token`, and create requests save the new ids. Every request checks the status code, and many also check the response body. The *Permissions and errors* folder shows `401`, `403`, `404`, `409`, `422` and `400`. The collection can be run again on the same database.
