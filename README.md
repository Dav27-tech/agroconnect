# AgroConnect

AgroConnect is a multi-seller agricultural marketplace for the Democratic Republic of the Congo (DRC). It connects independent agricultural sellers with buyers across the country's 26 provinces.

> **Marketplace model:** AgroConnect is a technology intermediary. Sellers own and manage their products, prices, and stock; AgroConnect does not buy, store, or resell agricultural products.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, TypeScript, REST API, Zod |
| Database | PostgreSQL, Prisma migrations, `pg` runtime client |
| Currency | CDF |
| Languages | French and English interface |

## Quick start

Requirements: Node.js 20.9 or later, npm, and PostgreSQL.

```powershell
npm install --prefix backend
npm install --prefix frontend
Copy-Item backend/.env.example backend/.env
```

Set `DATABASE_URL` in `backend/.env` to your PostgreSQL database, then apply migrations:

```powershell
npm run db:migrate --prefix backend
```

Run the API and frontend in separate terminals:

```powershell
npm run dev:backend
npm run dev:frontend
```

Open `http://localhost:3000`. The API health check is at `http://localhost:5000/api/health`.

## Container deployment

Docker Compose runs PostgreSQL, the backend API, and the frontend as separate services. Docker Compose v2 is required.

From the repository root, copy the container environment template and edit it before starting the services:

```powershell
Copy-Item .env.docker.example .env -NoClobber
```

Replace the sample values with a long, URL-safe `POSTGRES_PASSWORD`, a random `JWT_SECRET` of at least 32 characters, and the correct `CORS_ORIGIN`. An alphanumeric or hexadecimal database password avoids URL-encoding issues in the connection string. `NEXT_PUBLIC_API_URL` must be the API URL reachable by users' browsers; it is embedded in the frontend image at build time, so rebuild the frontend after changing it.

Build and start the stack:

```powershell
docker compose up --build -d
docker compose ps
```

Compose waits for PostgreSQL, applies pending Prisma migrations, then starts the backend and frontend. PostgreSQL data and uploaded product images are persisted in named volumes.

- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:5000/api/health`
- API documentation: `http://localhost:5000/api/v1/docs`

View service logs with `docker compose logs -f frontend backend`. Stop the services with `docker compose down`; this keeps the named data volumes. `docker compose down --volumes` deletes the database and uploaded files. For production, use HTTPS and set `CORS_ORIGIN` and `NEXT_PUBLIC_API_URL` to the public frontend and API origins.

## GitHub Actions and container packages

The [workflow](.github/workflows/ci.yml) runs on pull requests and pushes to `main`. It applies migrations to a temporary PostgreSQL service, runs backend business-rule and CORS tests, lints the frontend, and builds both applications. Only after these checks pass on `main` or a `v*` version tag does it publish the backend, frontend, and migration-runner images to GitHub Container Registry (GHCR), tagged with the branch or release and commit SHA. It prepares images but does not deploy them.

Before using the published frontend image, add the repository variable `NEXT_PUBLIC_API_URL` in GitHub Settings → Secrets and variables → Actions. Set it to the API URL reachable by browsers (for example, `https://api.example.com/api/v1`); this value is embedded in the frontend image at build time. `NEXT_PUBLIC_FORMSPREE_FORM_ID` is optional. The workflow uses `GITHUB_TOKEN` to publish packages.

To run Compose with published images, set `BACKEND_IMAGE`, `FRONTEND_IMAGE`, and `MIGRATIONS_IMAGE` in `.env` to the matching `ghcr.io/<owner>/agroconnect-backend:<tag>`, `ghcr.io/<owner>/agroconnect-frontend:<tag>`, and `ghcr.io/<owner>/agroconnect-migrations:<tag>` references. Use the same tag for all three images, then run `docker compose pull` and `docker compose up -d --no-build`. GHCR packages may be private; authenticate on the deployment host with `docker login ghcr.io` and a token that has `read:packages`, or make the packages public in GitHub settings. Never commit that token.

## Deploying the GHCR images to Render

Create a Render PostgreSQL database and select the same region as the backend. Create a backend Web Service from the published `agroconnect-backend` image and configure `DATABASE_URL` with the database's internal URL, along with `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CORS_ORIGIN`. Set the service's health check path to `/api/health`.

In the backend service's **Settings → Build & Deploy → Pre-Deploy Command**, enter:

```text
npm run db:migrate
```

Render runs this command before deploying each new backend version. The backend image includes the Prisma CLI, config, and migration files required by this command, so no always-running migration service is needed. Render's pre-deploy command is available on paid web services. Keep the separately published `agroconnect-migrations` image for Docker Compose deployments.

Create a frontend Web Service from the published `agroconnect-frontend` image. Before building it in GitHub Actions, set the repository variables `NEXT_PUBLIC_API_URL` and `BACKEND_INTERNAL_URL` to URLs that resolve to the Render backend, for example `https://<backend-name>.onrender.com/api/v1`. The frontend image embeds these values at build time. Configure `CORS_ORIGIN` on the backend to the frontend's public URL.

Attach persistent storage to the backend at `/app/uploads` to preserve uploaded product photos across deploys. GHCR image-backed services do not automatically deploy when a new image is published; trigger a manual deploy in Render or configure a deploy hook after image publication.

## Create the initial super administrator

For a non-Docker setup, after configuring `backend/.env` and starting PostgreSQL, run the migrations and the interactive setup from the repository root:

```powershell
npm run db:migrate --prefix backend
npm run superadmin:create --prefix backend
```

The setup prompts for the account details and a hidden password (at least 12 characters). It creates the initial `SUPER_ADMIN` account, which also has the `ADMIN` role. Sign in at `http://localhost:3000/connexion` with the account email. See the [backend README](backend/README.md#create-the-initial-super-administrator) for the phone-number format and setup details.

For a Docker deployment, create the account interactively inside the running backend container:

```powershell
docker compose exec backend node scripts/create-super-admin.js
```

## Documentation

- [Frontend setup and details](frontend/README.md)
- [Backend setup, API, and database](backend/README.md)
- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Business rules](docs/BUSINESS_RULES.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database](docs/DATABASE.md)
- [External integrations](docs/EXTERNAL_INTEGRATIONS.md)
- [Development guide](docs/DEVELOPMENT_GUIDE.md)

The application is not production-ready without environment-specific security, deployment, monitoring, and database configuration.
