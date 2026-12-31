# Atish Labs

Portfolio site and blog: a prerendered React app and a Spring Boot modular monolith on PostgreSQL.

| Folder | Contents |
| --- | --- |
| `web/` | React and TypeScript app (React Router, Redux Toolkit) |
| `api/` | Spring Boot modular monolith |
| `deploy/` | Docker Compose, Caddy, settings example |
| `docs/decisions/` | Decision records |

## Run locally

You need Docker, JDK 25 or newer, and Node 22.22 or newer.

First time only: copy `deploy/.env.example` to `deploy/.env` and fill in the passwords and `JWT_SECRET`.

```bash
docker compose -f deploy/compose.yaml up -d db   # database on port 5433
(cd api && ./mvnw spring-boot:run)               # API on port 8080
(cd web && npm ci && npm run dev)                # site on port 5173, in a second terminal
```

Open <http://localhost:5173>.

To run everything in containers, as on the server:

```bash
docker compose -f deploy/compose.yaml up -d --build --wait
```

Then open <http://localhost:8000>.

The admin dashboard is at `/admin`. Log in with `ADMIN_USERNAME` and `ADMIN_PASSWORD` from `deploy/.env`.
Use Chrome or Firefox locally: Safari refuses secure cookies on plain HTTP.

### Add a post with a migration

Posts are normally written in the dashboard. To ship one with the code instead, copy
`V4__add_post_underscore_in_spring_data_jpa.sql` in `api/src/main/resources/db/migration` to the next
version number. Never change a migration that has already run; the API would refuse to start.
Avoid `${` in the text, because Flyway reads it as a placeholder.

## Test

```bash
(cd api && ./mvnw verify)                        # needs Docker for Testcontainers
(cd web && npm run typecheck && npm test)
```

End-to-end tests use their own stack and database:

```bash
cd web
npx playwright install chromium-headless-shell   # first time only
npm run e2e:up && npm run e2e && npm run e2e:down
```

Repeated runs can hit the login limit of 5 a minute; wait a minute, or start with a fresh stack.

## Deploy

Merging into `main` tests, builds and deploys, once the server is set up: see
[docs/server-setup.md](docs/server-setup.md).
