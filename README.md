# NEXORA

NEXORA is a React and Express workspace and task management application.

## Development setup

Prerequisites: Node.js 20 or newer, npm, and a MongoDB replica set (Atlas is suitable) for development. Multi-document workspace and membership cleanup uses MongoDB transactions.

Install dependencies separately:

```sh
cd backend && npm install
cd ../frontend && npm install
```

Copy `backend/.env.example` to `backend/.env` and set a development MongoDB URI and a private JWT secret. The example contains placeholders only. `frontend/.env.example` sets `VITE_API_BASE_URL=http://localhost:5000`; copy it to `frontend/.env` if you need a different API origin.

Run the API and UI in separate terminals:

```sh
cd backend && npm run dev
cd frontend && npm run dev
```

The API health check is `GET http://localhost:5000/`. The frontend is served by Vite at `http://localhost:5173` by default. Production builds: `cd backend && npm start` and `cd frontend && npm run build` (serve `frontend/dist` with a static host configured to fall back to `index.html`).

## Architecture

- `backend/src` contains Express routes, controllers, Mongoose models, validators, authentication, workspace membership authorization, and database configuration.
- `frontend/src/providers` owns authenticated session and selected-workspace state.
- `frontend/src/features` groups authentication, workspaces, members, and tasks with their API operations, forms, and screens.
- `frontend/src/lib/api-client.ts` centralizes credentialed JSON requests and API errors. Authentication stays in the HTTP-only cookie; browser storage holds only the selected workspace ID and theme preference.

## Testing

Backend tests:

```sh
cd backend
npm test                 # mocked unit tests and isolated MongoDB integration tests
npm run test:unit
npm run test:integration
```

Integration tests start a disposable MongoDB replica set through `mongodb-memory-server`. They do not use `backend/.env` or a configured development database. The first run may download a MongoDB binary.

Frontend checks:

```sh
cd frontend
npm test
npm run test:watch
npm run test:coverage
npm run typecheck
npm run lint
npm run build
```

Vitest, React Testing Library, User Event, and MSW cover user-visible behavior with mocked HTTP responses. They are not live backend integration tests.

Browser tests use Playwright with a real Chromium browser and the real API. Install the browser once, then run:

```sh
cd frontend
npx playwright install chromium
npm run test:e2e
```

`playwright.config.ts` starts `backend/test/e2e/start-server.js`, which creates a fresh in-memory MongoDB replica set and starts the API with only that generated connection string. It then starts Vite with the test API URL. The launcher never reads `.env` database settings. The replica set is discarded when Playwright stops the API process. Keep the test ports `5101` and `5174` available. Vite's process lock identifies a project by its root and config path, so the E2E server uses a tiny separate config entry that reuses the existing Vite config; it can coexist with a normal dev server on port 5173 while `--strictPort` prevents fallback.

## Environment files

Use `backend/.env.example` and `frontend/.env.example` as templates. Keep real `.env` files local; Git ignores them. Never put credentials in frontend environment variables because Vite exposes those values to browser code.
