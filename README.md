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

## Test

```bash
(cd api && ./mvnw verify)                        # needs Docker for Testcontainers
(cd web && npm run typecheck && npm test)
```
