# AgroConnect Backend

The backend is a TypeScript REST API built with Express 5. It provides marketplace, authentication, inventory, order, delivery-operation, and administration endpoints. PostgreSQL stores persistent application data; Prisma manages the schema and migrations, while application queries use the `pg` client.

## Requirements

- Node.js 20.9 or later
- npm
- PostgreSQL

## Configuration

Copy the example environment file and set values for your environment:

```powershell
Copy-Item .env.example .env
```

Required production settings include:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens (at least 32 characters in production) |
| `CORS_ORIGIN` | Allowed frontend origin(s) |
| `PORT` | API port; defaults to `5000` |
| `JWT_EXPIRES_IN` | Token lifetime; defaults to `7d` |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window |
| `RATE_LIMIT_MAX_REQUESTS` | Maximum requests per window |

Never commit `.env` or use development secrets in production.

## Install, migrate, and run

From the repository root:

```powershell
npm install --prefix backend
npm run db:migrate --prefix backend
npm run dev:backend
```

Or from this directory:

```powershell
npm install
npm run db:migrate
npm run dev
```

The API listens on `http://localhost:5000` by default. Check `http://localhost:5000/api/health`; API documentation is served at `http://localhost:5000/api/v1/docs`.

## Create the initial super administrator

Configure `backend/.env`, start PostgreSQL, and apply the database migrations first. From the repository root, run this command in an interactive terminal:

```powershell
npm run db:migrate --prefix backend
npm run superadmin:create --prefix backend
```

The script builds the backend, then prompts for the administrator's full name, email, DRC phone number, and password. The password is entered without being displayed and must contain at least 12 characters. Enter the phone number as `+243` followed by nine digits, or as `0` followed by nine digits.

The script creates one account with both `SUPER_ADMIN` and `ADMIN` roles. It refuses to create another super administrator if one already exists. Sign in at `http://localhost:3000/connexion` with the email and password; super administrators are directed to `/super-admin`.

Run this only against the intended database, and keep the password and `.env` file private.

For a Docker Compose deployment, start the services from the repository root first. Compose applies migrations automatically; then create the account interactively in the running API container:

```powershell
docker compose exec backend node scripts/create-super-admin.js
```

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run the API with `tsx watch` |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled API |
| `npm run db:migrate` | Apply pending Prisma migrations |
| `npm run superadmin:create` | Build and interactively create the initial super administrator |
| `npm run prisma:migrate` | Create/apply a development migration |
| `npm run prisma:generate` | Generate Prisma client artifacts |
| `npm test` | Run route, business-rule, and CORS validation scripts |

Tests may use PostgreSQL and create temporary records. Confirm the configured database before running them.

## API areas

- Authentication and account management
- Users, seller profiles, and product categories
- Products, seller offers, and inventory
- Cart calculation and multi-seller orders
- Delivery operations and courier collection reconciliation
- Notifications, finance, and administration

Most protected endpoints require a bearer token. Role and ownership checks are implemented per route; consult the OpenAPI page for endpoint details.

## Project structure

- `src/server.ts` — HTTP server lifecycle
- `src/app.ts` — Express application and middleware
- `src/config/` — environment and DRC-specific settings
- `src/common/` — middleware, money calculations, security, and errors
- `src/database/` — PostgreSQL client and in-memory development store
- `src/modules/` — domain controllers, schemas, and routes
- `prisma/schema.prisma` and `prisma/migrations/` — database schema and migration history

AgroConnect acts as an intermediary: sellers remain responsible for their own products and inventory. Payments are collected by the courier at delivery; the API does not process customer online payments.
