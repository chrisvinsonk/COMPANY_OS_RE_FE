# THE PANTHEON — Frontend (COMPANY_OS_RE_FE)

React + Vite divine council interface for the THE PANTHEON backend. Consumes the
`/api` endpoints (health, executives, board meetings, decisions) and provides the
council chamber, executive oracle profiles, and conclave archive views.

## Included
- React 18 + Vite dev server
- Council chamber: create meetings, run deliberations, record Founder decisions
- Executive oracles: CEO / CFO / CTO / CSO profiles and mandates
- Conclaves archive: meeting list with status and decision history
- Vite proxy routes `/api` to the backend (default `http://127.0.0.1:8000`)

## Requirements
- Node.js 20+
- Backend running at the configured API base URL (see `.env`)

## Quick start

```bash
# Install dependencies
npm install

# Create the environment file from the example
cp .env.example .env
# Edit .env if the backend runs on a different host/port.

# Start the dev server
npm run dev
```

Open http://localhost:5173

## Environment variables
Copy `.env.example` to `.env` and adjust as needed. Vite exposes variables prefixed
with `VITE_` to client code and to the dev-server proxy.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL of the THE PANTHEON backend | `http://127.0.0.1:8000` |
| `VITE_APP_NAME` | App display name | `THE PANTHEON` |

The dev server proxies `/api` to `VITE_API_BASE_URL`, so the frontend makes relative
`/api/...` requests that are forwarded to the backend.

## Connecting to the backend
1. Start the backend repo (`COMPANY_OS_PY_BE`) on port 8000.
2. Ensure `VITE_API_BASE_URL=http://127.0.0.1:8000` in frontend `.env` (default).
3. Run `npm run dev` here and open http://localhost:5173.

## Production build
```bash
npm run build      # output to dist/
npm run preview    # serve the production build locally
```

### Deploying the frontend to Render
For a Render Web Service, use:

- Build command: `npm ci && npm run build`
- Start command: `npm start`

The start command serves the built app on `0.0.0.0` and uses Render's `PORT`.
Set `VITE_API_BASE_URL` to `https://company-os-py-be.onrender.com` and set
`VITE_CLERK_PUBLISHABLE_KEY` in the Render service environment before building.
Vite embeds `VITE_` variables at build time.

After deployment, allow the frontend's exact `https://<frontend-service>.onrender.com`
origin in the backend's `API_CORS_ORIGINS` and in Clerk's allowed origins.