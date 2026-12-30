# Video Library

A full-stack application to organise and watch a catalogue of videos: a Fastify REST API, a Vue 3 interface and a MySQL database. It started as a technical challenge and was later reworked with roles, validation, tests and containers.

![Library with search and category filter](docs/screenshots/library.png)

| Managing videos | On a phone |
| --- | --- |
| ![Video form](docs/screenshots/video-form.png) | <img src="docs/screenshots/mobile.png" alt="Video list on a phone" width="240"> |

## The problem

Teams that collect video links in chats and spreadsheets lose track of them. This project keeps them in one searchable place, grouped by category, with accounts to control who can change the catalogue.

## Features

- Search by title or description, filter by category, and pagination.
- YouTube videos play on the page. The player loads only after a click, from the `youtube-nocookie.com` domain.
- Create, edit and delete videos and categories. A category with videos cannot be deleted by accident.
- Accounts with two roles. Users manage the catalogue and their own account; administrators also manage users.
- Interface in Portuguese and English, usable on phones and with a keyboard.
- OpenAPI documentation at `/docs`, a health check and optional OpenTelemetry traces.

## Technology

| Part | Tools |
| --- | --- |
| API | Node.js 22, Fastify 5, Prisma 6, JWT, bcrypt |
| Interface | Vue 3, Pinia, Vue Router, Vue I18n, Tailwind CSS 3, Vite 7 |
| Database | MySQL 8.4 |
| Quality | Node test runner, Vitest, ESLint, Prettier, GitHub Actions |
| Operations | Docker Compose, nginx, OpenTelemetry, Jaeger |

## Architecture

```mermaid
flowchart LR
    Browser --> Web["nginx<br/>Vue application"]
    Web -- "/api" --> API["Fastify API"]
    API --> DB[(MySQL)]
    API -. traces .-> Jaeger
```

- `backend/src/app.js` builds the API from a configuration and a database client, so tests run the real routes without opening a port.
- Each file in `backend/src/routes` holds one resource. JSON schemas validate the input, shape the output and generate the documentation.
- Errors always have the form `{ "error": "message", "code": "CODE" }`. The interface translates the code.
- `ManagedList.vue` and `useCrud.js` implement the list, form and delete flow once for videos, categories and users.
- Browser and API share one origin, through nginx in production and the Vite proxy in development.

## Run with Docker

```bash
cp .env.example .env
```

Fill in `JWT_SECRET` and `MYSQL_PASSWORD`, set `SEED_DEMO_DATA=true` to get the fictional accounts and sample videos, then:

```bash
docker compose up --build
```

Open <http://localhost:8080>. With demo data, sign in as `admin@example.com` or `user@example.com`, password `demo-password`. Do not use demo data on a public server.

To see traces, set `OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4318` in `.env`, run `docker compose --profile tracing up --build` and open <http://localhost:16686>.

## Run without Docker

You need Node.js 22.15 or newer and a MySQL server.

```bash
cd backend
npm install
cp .env.example .env      # set DATABASE_URL and JWT_SECRET
npm run migrate
SEED_DEMO_DATA=true npm run seed
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The API documentation is at <http://localhost:3000/docs>.

### Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | MySQL connection | required |
| `JWT_SECRET` | Signs sessions, at least 32 characters | required |
| `JWT_EXPIRES_IN` | Session length | `8h` |
| `HOST`, `PORT` | Address of the API | `127.0.0.1`, `3000` |
| `CORS_ORIGINS` | Other origins allowed to call the API, comma-separated | none |
| `TRUST_PROXY` | Read the client address from `X-Forwarded-For` | `false` |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | OpenTelemetry collector | tracing off |
| `VITE_API_URL` | API address, when it is not under `/api` (frontend, at build time) | `/api` |

### First administrator

New accounts are regular users. Create one in the interface and promote it:

```bash
cd backend && npm run user:promote -- you@example.com
```

## API

| Method | Path | Access |
| --- | --- | --- |
| `POST` | `/login` | public |
| `GET` | `/me` | signed in |
| `POST` | `/users` | public registration |
| `GET` | `/users` | administrators |
| `PUT`, `DELETE` | `/users/:id` | own account or administrators |
| `GET` | `/categories`, `/videos` | public |
| `POST`, `PUT`, `DELETE` | `/categories`, `/videos` | signed in |
| `GET` | `/health`, `/docs` | public |

`GET /videos` accepts `search`, `categoryId`, `page` and `pageSize`. The `X-Total-Count` header has the number of matches.

## Tests

The API tests use a real MySQL database and delete all of its rows, so they refuse a database whose name does not end in `_test`.

```bash
cd backend
export TEST_DATABASE_URL="mysql://root:root@localhost:3306/video_library_test"
DATABASE_URL=$TEST_DATABASE_URL npm run migrate
npm test && npm run lint
```

```bash
cd frontend
npm test && npm run lint && npm run build
```

GitHub Actions runs both suites, audits the dependencies and starts the complete Docker setup.

## Security and privacy

- The API does not start without a strong `JWT_SECRET`. Passwords are stored as bcrypt hashes and never returned.
- The role is read from the database on each request, so a demotion or deletion takes effect at once.
- Login accepts ten attempts per minute from one address and does not reveal whether an email exists.
- The last administrator cannot be demoted or deleted.
- nginx sends a Content Security Policy that only allows YouTube thumbnails and players from outside.

## Known limitations

- The session token is kept in `localStorage`, and logging out does not revoke it on the server before it expires.
- Registration is open and there is no email confirmation or password recovery.
- Any signed-in user can change any video or category.
- Titles and descriptions are limited to 191 characters by the original database schema.

## Roadmap

- Sessions in HTTP-only cookies with server-side revocation.
- Password recovery by email.
- Longer descriptions, through a migration.
- Pagination on the management pages.

## Author

[Brayan Wosch](https://github.com/Woschbrayan)
