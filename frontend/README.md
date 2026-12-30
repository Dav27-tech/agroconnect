# AgroConnect Frontend

The AgroConnect web application is built with Next.js App Router, React, TypeScript, and Tailwind CSS. Its interface is available in French and English; use the globe control in the navigation bar to switch languages. The selection is saved in the browser.

## Requirements

- Node.js 20.9 or later
- npm
- The AgroConnect backend API running (default: `http://localhost:5000`)

## Configuration

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

The contact form can optionally be configured with a Formspree form ID:

```env
NEXT_PUBLIC_FORMSPREE_FORM_ID=your_form_id
```

Do not put secrets in `NEXT_PUBLIC_*` variables; they are exposed to the browser.

## Install and run

From the repository root:

```powershell
npm install --prefix frontend
npm run dev:frontend
```

Or from this directory:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. Start the backend separately; see [backend setup](../backend/README.md).

## Docker deployment

The root `docker-compose.yml` builds and runs the frontend and backend in separate containers, along with PostgreSQL. Follow the [container deployment instructions](../README.md#container-deployment).

`NEXT_PUBLIC_API_URL` is a build-time setting and must point to an API origin accessible from the user's browser. Rebuild the frontend image after changing it. Compose configures a separate internal backend URL for the Next.js image rewrite used by uploaded product photos.

## Checks

```powershell
npm run lint
npm run build
```

The `build` script first regenerates the Tailwind CSS bundle and then runs a production Next.js build.

## Structure

- `src/app/` — routes, root layout, and global styles
- `src/components/` — shared layout, marketplace, dashboard, and UI components
- `src/context/` — authentication, cart, realtime, and language state
- `src/i18n/` — French-to-English interface messages
- `src/services/` — API client
- `src/types/` — frontend domain types

Product names, seller-provided descriptions, and other database content are displayed as entered; the language switch translates interface copy, not user-generated content.
