# Pokédex – Fullstack React + NestJS

A small full-stack web app: register, log in, browse every Pokémon from [PokéAPI](https://pokeapi.co), open a profile card, and **catch / release** Pokémon. Your caught collection is stored on the server, per user, and can be filtered and sorted.

Built as a solution to the *Fullstack React + NodeJS home assignment* (requirement checklist in [section 7](#7-assignment-checklist)).

---

## Contents
1. [Features](#1-features)
2. [Tech stack](#2-tech-stack)
3. [Getting started](#3-getting-started) – local, Docker, or GitHub Codespaces
4. [Configuration](#4-configuration)
5. [Using the app](#5-using-the-app)
6. [API reference](#6-api-reference)
7. [Assignment checklist](#7-assignment-checklist)
8. [Architecture and design decisions](#8-architecture-and-design-decisions)
9. [Project structure](#9-project-structure)
10. [Known limitations](#10-known-limitations)
11. [Troubleshooting](#11-troubleshooting)
12. [Deployment](#12-deployment)

---

## 1. Features

- Register, log in and log out (log out really invalidates the token on the server).
- **Explore** page: type dropdown, search by name, an "only my caught" checkbox, and a list of Pokémon. Caught Pokémon have a **green border**.
- **Profile card** per Pokémon: picture, name, weight, height, non-hidden abilities, and a **Catch / Release** button.
- **My Pokémon** page: your caught Pokémon with filtering (name, type) and sorting (date caught, name, Pokédex number), done by the backend. Release from here too.
- Back navigation does **not** re-fetch: fetched data is cached in a global store, and the list filters are remembered.
- Spinner while data loads; readable error messages when something fails.
- Swagger documentation of the backend at `/docs`.
- Dockerfiles for both projects and a `docker-compose.yml`.

## 2. Tech stack

| Part | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router 6, Zustand (global state), Axios, plain CSS |
| Backend | NestJS 10, TypeScript, TypeORM, class-validator, `@nestjs/swagger`, `@nestjs/jwt`, bcryptjs |
| Database | SQLite file, accessed through TypeORM using `sql.js` (pure JavaScript, no native build step) |
| External API | [pokeapi.co](https://pokeapi.co) REST API |

---

## 3. Getting started

You need **Node.js 20 or newer** (with npm) for options A and C, or **Docker** for option B. The app needs internet access because it calls pokeapi.co.

### Option A – Run locally (two terminals)

```bash
# Terminal 1 – backend (http://localhost:3000)
cd backend
npm install
npm run start:dev

# Terminal 2 – frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** and click *Create an account*. Swagger docs: **http://localhost:3000/docs**.

The frontend dev server forwards every `/api/...` request to the backend, so you only ever use the frontend address in the browser.

### Option B – Docker

```bash
docker compose up --build
```

- Website: **http://localhost:8080**
- API docs: **http://localhost:3000/docs**

Set your own secret for anything beyond a demo:
`JWT_SECRET="some-long-random-text" docker compose up --build`.
The database is stored in the Docker volume `db-data`, so it survives restarts.

### Option C – GitHub Codespaces (nothing to install)

1. Put this project in a GitHub repository (it needs at least one commit).
2. On the repository page: **Code → Codespaces → Create codespace on main**.
3. In the terminal that opens, start the two services exactly like Option A (the second one in a new terminal tab).
4. Open the **Ports** tab, find port **5173** and click the globe icon to open the website. For Swagger, open port **3000** and add `/docs` to the address.

Only port 5173 needs to be opened for the app itself, because the frontend proxies API calls to the backend inside the Codespace.

### Production build (without Docker)

```bash
cd backend  && npm run build && npm run start:prod     # serves the API on PORT (default 3000)
cd frontend && npm run build                           # static files in frontend/dist
```

The static files must be served from a web server that forwards `/api` to the backend (see `frontend/nginx.conf`).

---

## 4. Configuration

All settings are optional environment variables with safe defaults for development.

| Variable | Used by | Default | Meaning |
|---|---|---|---|
| `PORT` | backend | `3000` | Port the API listens on |
| `DATABASE_PATH` | backend | `data/pokedex.sqlite` | Where the SQLite file is saved (folder is created automatically) |
| `JWT_SECRET` | backend | `dev-only-secret-change-me` | Secret used to sign login tokens. **Always set your own outside development.** |
| `API_URL` | frontend dev server | `http://localhost:3000` | Where the Vite dev server forwards `/api` calls |

---

## 5. Using the app

1. **Register** with a username (3–30 letters, numbers or underscores) and a password (6–72 characters), or log in.
2. On **Explore**, pick a type, type part of a name, or tick *Only my caught*. Click a name to open its profile card.
3. Press **Catch**. The button changes to **Release**, and the name gets a green border back on the list.
4. Open **My Pokémon** to filter and sort your collection, or release Pokémon.
5. **Log out** (top right) ends the session.

Behaviours worth knowing:
- The search box filters the list that is currently shown (all Pokémon, or the selected type).
- Usernames are not case-sensitive (`Ash` and `ash` are the same account).
- Login lasts 7 days, or until you log out.

---

## 6. API reference

Base path: `/api`. Interactive documentation (try-it-out, request and response shapes): **`/docs`** on the backend.
Protected endpoints need the header `Authorization: Bearer <accessToken>`.

| Method | Path | Auth | Success | Description |
|---|---|---|---|---|
| POST | `/auth/register` | – | 201 + token | Create an account. 409 if the username is taken |
| POST | `/auth/login` | – | 200 + token | Log in. 401 on wrong credentials |
| POST | `/auth/logout` | ✔ | 204 | Revoke all tokens of the user |
| GET | `/pokemon/caught` | ✔ | 200 + list | List caught Pokémon. Query: `search`, `type`, `sortBy` (`caughtAt` \| `name` \| `pokemonId`), `order` (`asc` \| `desc`) |
| POST | `/pokemon/:id/catch` | ✔ | 201 + Pokémon | Catch by PokéAPI id. Idempotent. 404 if the id does not exist |
| DELETE | `/pokemon/:id/catch` | ✔ | 204 | Release. Idempotent |

Example with `curl`:

```bash
# register and keep the token
TOKEN=$(curl -s -X POST localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"ash","password":"pikachu123"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')

curl -X POST   localhost:3000/api/pokemon/25/catch -H "Authorization: Bearer $TOKEN"
curl           "localhost:3000/api/pokemon/caught?sortBy=name&order=asc" -H "Authorization: Bearer $TOKEN"
curl -X DELETE localhost:3000/api/pokemon/25/catch -H "Authorization: Bearer $TOKEN"
```

---

## 7. Assignment checklist

Items in **bold** are the ones the assignment marks (red) as required on the backend too.

| Requirement | Where it is implemented |
|---|---|
| Use the pokeapi.co REST API | `frontend/src/api/pokeapi.ts` (browsing), `backend/src/pokemon/pokeapi.service.ts` (validating a catch) |
| **Register / log in / log out** | `backend/src/auth/*`, `frontend/src/pages/AuthPage.tsx`, `components/Layout.tsx` |
| **Catch and release** | `backend/src/pokemon/*`, `frontend/src/pages/PokemonDetailPage.tsx` |
| **List / catch / release endpoints only for logged-in users** | `JwtAuthGuard` on the whole `PokemonController`; `ProtectedRoute` on the frontend |
| **List the user's caught Pokémon, release them** | `GET /pokemon/caught`, *My Pokémon* page |
| **Filter and sort caught Pokémon** | Query parameters of `GET /pokemon/caught` (`ListCaughtDto`), *My Pokémon* page |
| Types in a dropdown on the main screen | `components/TypeSelect.tsx`, `pages/HomePage.tsx` |
| Selecting a type lists its Pokémon | `HomePage` → `loadByType` |
| Search bar by name | `HomePage` |
| Profile card: picture, name, weight, height, non-hidden abilities | `PokemonDetailPage` (`fetchPokemonDetail` drops hidden abilities) |
| Catch button → turns into Release; caught marked on the list (green border) | `PokemonDetailPage`, `.name-link.caught` in `index.css` |
| Checkbox next to the search bar: only caught | `HomePage` |
| Back navigation without re-fetching | Back button + browser back; cache and filters in `store/pokemonStore.ts` |
| Loader / spinner while fetching | `components/Spinner.tsx`, store `pending` counter |
| React + TypeScript + global state; NodeJS (NestJS) + ORM + TypeScript + database | React + Zustand; NestJS + TypeORM + SQLite |
| Expandable, DRY, component-based, ES6 | Feature modules on the backend; shared components (`AuthPage` serves login *and* register; `TypeSelect`, `TypeChips`, `Spinner` are reused) |
| JSDoc documentation | Doc comments on modules, services, controllers, store and API helpers |
| Swagger (bonus) | `/docs` |
| Git (shared repository) | – |
| Docker (bonus) | `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml` |
| Deployment (bonus) | See [section 12](#12-deployment) |

---

## 8. Architecture and design decisions

**Who talks to whom.** The browser fetches the *browsing* data (type list, Pokémon names, profile details) directly from pokeapi.co. Everything that belongs to a user (accounts, caught Pokémon) goes through the NestJS backend.

**Authentication.** Passwords are hashed with bcrypt. Login returns a JWT (7 days). The token contains the user id and a *token version*; **logout increases the version in the database**, so a token that was copied before logging out stops working immediately. `JwtAuthGuard` checks the signature and the version on every protected request. The frontend keeps the token in `localStorage` and logs the user out locally if the server ever answers 401.

**Catching is validated server-side.** `POST /pokemon/:id/catch` receives only an id. The backend fetches the name, picture and types from pokeapi.co itself, so a client cannot store invented data. Catch and release are idempotent, which keeps the UI consistent if a request is repeated.

**Filtering and sorting live in the database.** The backend builds the query with TypeORM's query builder. The sort column is checked against a whitelist (`class-validator`) before use. Types are stored as `,fire,flying,` so an exact type can be matched with a simple `LIKE '%,fire,%'`, which works on any SQL database.

**Frontend state.** Zustand holds cached PokéAPI data (types, all names, per-type lists, profile details), the caught list, and the Explore page's filters. Each loader skips the network call when its data is already cached and shares a single in-flight request when called twice. Because of this, going back from a profile card returns to the same list with the same filters, without fetching again.

**One origin for the browser.** In development Vite forwards `/api` to the backend; in Docker nginx does. No CORS configuration is needed for the app, and only one port has to be exposed (important in Codespaces).

**Database portability.** TypeORM entities are database-agnostic. Moving to PostgreSQL means changing the `TypeOrmModule.forRoot` block in `backend/src/app.module.ts` and adding the driver.

---

## 9. Project structure

```
.
├── docker-compose.yml
├── .devcontainer/devcontainer.json     # Codespaces: Node 20, ports, Docker
├── backend/
│   ├── Dockerfile
│   └── src/
│       ├── main.ts                     # bootstrap, validation, Swagger
│       ├── app.module.ts               # database configuration
│       ├── auth/                       # register, login, logout, JwtAuthGuard
│       ├── users/                      # User entity and service
│       └── pokemon/                    # CaughtPokemon entity, service, controller, PokéAPI client
└── frontend/
    ├── Dockerfile, nginx.conf
    ├── vite.config.ts                  # dev proxy /api -> backend
    └── src/
        ├── api/                        # axios clients (backend, PokéAPI), error helper
        ├── store/                      # Zustand: login state, cached Pokémon data, session helpers
        ├── components/                 # Layout, ProtectedRoute, Spinner, TypeSelect, TypeChips
        ├── pages/                      # AuthPage, HomePage, PokemonDetailPage, MyPokemonPage
        └── types.ts, utils/, index.css
```

Handy scripts: backend `npm run start:dev | build | start:prod`; frontend `npm run dev | build | preview`.

---

## 10. Known limitations

Being upfront about what a production version would still need:

- **No automated tests** yet (manual testing through the UI and Swagger).
- `synchronize: true` creates the database tables automatically; production should use migrations.
- The SQLite database (through `sql.js`) is kept in memory and saved to a file after each change. That is fine for a demo, not for many concurrent users; use PostgreSQL there.
- The JWT is stored in `localStorage` (simple, but readable by any script running on the page); an HTTP-only cookie would be stricter.
- No rate limiting on login/register.
- The type list includes the special types PokéAPI returns (such as `unknown` and `shadow`); selecting one of them may show an empty list.
- `npm audit` reports vulnerabilities in the NestJS 10 build tooling (development dependencies only). Upgrading to a newer NestJS major version would address most of them.

---

## 11. Troubleshooting

| Problem | Fix |
|---|---|
| `ERESOLVE` error on `npm install` | Run `npm install --legacy-peer-deps` |
| "Cannot reach the server" in the app | The backend is not running, or `API_URL` points to the wrong place |
| Pokémon lists never load / spinner stays | pokeapi.co is unreachable from your network; check your internet connection |
| `Port 3000 / 5173 is already in use` | Stop the other program using that port, or set `PORT` for the backend |
| "Blocked request. This host is not allowed" (Vite) | Run `npm install` again in `frontend` so the latest Vite 5 is installed, then restart `npm run dev` |
| Suddenly back on the login page | Your session was ended (logged out elsewhere, 7 days passed, or the backend `JWT_SECRET` changed) |
| Want a clean database | Stop the backend and delete `backend/data/` (Docker: `docker compose down -v`) |

---

## 12. Deployment

The repository is ready to deploy with Docker on any host that runs containers (Render, Railway, Fly.io, a VPS, …):

- **Backend image:** set `JWT_SECRET`, and attach a **persistent disk** mounted at `/data`, otherwise the database is lost on every restart.
- **Frontend image:** `frontend/nginx.conf` forwards `/api` to a host called `backend` (the docker-compose service name). On other platforms change that address to your backend's URL.
- GitHub Pages can host only the static frontend (it cannot run the backend); that would additionally need the API base URL made configurable and a hash-based router.

No live deployment is included in this repository.
