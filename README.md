# Aptechka (Аптечка)

Aptechka is a Russian-language family care app for tracking scheduled medication and procedures. The workspace covers the patient profile, treatment plans, calendar, completion reports and notifications.

On the first visit, choose «Менеджер лечения» to create a profile, manage the schedule and household inventory, send care-team messages and read reports. Use «Выбрать экран» in the header to preview the patient schedule or caregiver checklist against that profile’s live data. The caregiver preview also lets the guest send chat messages labelled «Сиделка (демо)». The current backend identifies all requests as the same guest account. Use a local Compose instance for testing.

The production frontend can be installed on a phone. Opening its icon loads current access rights and restores the last selected role’s overview when the profile is unambiguous. Opening it offline shows a retry button. See the [mobile installation and preview instructions](frontend/README.md#установка-на-телефон).

See [Using Aptechka](https://github.com/crackedglass/aptechka-docs/blob/main/src/content/docs/guides/using-aptechka.md) for step-by-step walkthroughs of the current web app.

## Technology

| Component | Stack |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 7 |
| Backend | Java 27, Spring Boot 4.1, Spring Security, Spring Data JPA |
| Database | PostgreSQL 17, Liquibase migrations |
| Containers | Docker Compose, nginx serving the frontend and proxying the API |
| Deployment | Ansible playbooks and GitHub Actions |

## Run the full stack with Docker

Install Docker with the Docker Compose plugin and start the Docker daemon. No host Java or Node.js installation is required for this option. Run these commands from the repository root.

1. Create the local configuration:

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and replace `POSTGRES_PASSWORD=change-me` with your own password before starting. Leave `VITE_API_URL` empty for the supplied setup.

2. Build and start the services:

   ```bash
   docker compose up --build -d
   ```

   The first build downloads images and dependencies. PostgreSQL must become healthy before the backend starts; the frontend waits for the backend health check. Liquibase applies database migrations automatically.

3. Open [http://localhost:8765](http://localhost:8765), create a patient profile and add a treatment plan.

| Service | Local address |
| --- | --- |
| Web interface | http://localhost:8765 |
| Backend API | http://localhost:8080/api |
| Backend health check | http://localhost:8080/actuator/health |
| PostgreSQL | `127.0.0.1:5432` |

The nginx frontend also proxies `/api/` and `/actuator/health` to the backend. The API has no landing page at `/api`; see the [backend API reference](backend/README.md) for endpoints. See the [tracking use cases and event flows](https://github.com/crackedglass/aptechka-docs/blob/main/src/content/docs/reference/tracking-use-cases.md) for sequence diagrams and event diagrams, and the [tracking rollout and recovery guide](https://github.com/crackedglass/aptechka-docs/blob/main/src/content/docs/guides/tracking-rollout.md) for deployment and data handling.

Useful commands:

```bash
docker compose ps
docker compose logs -f backend
docker compose down
```

Database data lives in a named Docker volume and survives ordinary `docker compose down`. Adding `--volumes` deletes that data; see the [Docker Compose command reference](https://docs.docker.com/reference/cli/docker/compose/down/).

## Local development

### Frontend only

Use Node.js 24 and npm, matching the frontend CI configuration. Start the backend and PostgreSQL before opening the app.

```bash
cd frontend
npm ci
VITE_API_URL=http://localhost:8080 npm run dev
```

Open [http://127.0.0.1:8765](http://127.0.0.1:8765). The development server binds to the loopback interface and requires port `8765` to be free. Stop the Docker frontend first if it is using that port.

From `frontend/`:

```bash
npm test          # Run frontend logic tests
npm run build    # Check TypeScript and build into dist/
npm run format   # Format source and tests
```

The Docker frontend build uses pnpm with its committed lockfile; the commands above use npm with the lockfile used by CI. For tracking in Vite, set `VITE_API_URL=http://localhost:8080` when starting the frontend and allow the frontend origin in the backend CORS setting. The Docker frontend uses its same-origin nginx proxy by default.

### Backend with a local JVM

Install JDK 27. Use the included Gradle wrapper; a separate Gradle installation is not required.

First create and edit the root `.env` as described above, then start only PostgreSQL from the repository root:

```bash
docker compose up -d postgres
```

In a terminal, set the backend database credentials to the same values used in `.env`, then run the backend:

```bash
cd backend
export DB_URL='jdbc:postgresql://localhost:5432/aptechka'
export DB_USERNAME='aptechka'
export DB_PASSWORD='replace-with-your-postgres-password'
./gradlew bootRun
```

If you changed `POSTGRES_DB` or `POSTGRES_USER`, update the URL and username accordingly. `bootRun` does not automatically load the root Compose `.env`. Keep port `8080` free by stopping the containerized backend before running a local one. On Windows, use `gradlew.bat` and your shell's environment variable syntax.

From `backend/`, run tests with:

```bash
./gradlew test
```

Backend tests use H2 and do not require Docker or a running PostgreSQL instance.

## Configuration

| Variable | Purpose |
| --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Database settings for Docker Compose; the password is required |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Database connection for a backend running outside Compose |
| `APP_TIMEZONE` | Patient's local time zone for dose schedules; defaults to `Europe/Moscow` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated browser origins allowed to access the backend |
| `VITE_API_URL` | Tracking API origin when served separately, such as on GitHub Pages. Leave empty for the same-origin proxy. |

The root `.env` configures the root Compose stack. The separate `backend/compose.yaml` uses `backend/.env`; use one Compose setup at a time to avoid port conflicts.

## Repository layout

```text
frontend/         React application, browser assets, and frontend tests
backend/          Spring Boot API, database migrations, and backend tests
compose.yaml      Full local stack: PostgreSQL, backend, and frontend
deploy/ansible/   Server provisioning and deployment configuration
openspec/         Specifications and change planning artifacts
docs/            Maintained in the separate aptechka-docs repository
.github/workflows/ CI and deployment workflows
```

See the [Aptechka documentation](https://github.com/crackedglass/aptechka-docs).

See the [frontend guide](frontend/README.md) for frontend usage and the [backend guide](backend/README.md) for API endpoints and migration conventions.
