# BulSU TradeSpace

BulSU TradeSpace is a campus marketplace web app built for Bulacan State University students (currently set up for Meneses Campus). Students can sign up with their email, post items for sale, swap, or giveaway, offer campus services, and schedule on-campus meetups with other students.

Made for ELECTIVE3 by [names].

## Tech Stack

- Frontend: React, Vite, React Router, and Lucide icons
- Backend: Node.js, Express, and Prisma ORM
- Database and Auth: Supabase (PostgreSQL + Supabase Auth with email OTP)
- Image Storage: Google Drive API (via OAuth `token.json`)

## Project Structure

The repo is split into two main folders plus a couple of root helper files:

- `front/` holds the React + Vite client, CSS files, and `vercel.json` rewrite rules.
- `back/` holds the Express server (`server.js`), API routes and helpers (`src/`), Prisma schema and migrations (`prisma/`), and Jest unit tests (`src/lib/__tests__/`).
- Root `package.json` has `concurrently` helper scripts, and `authorize-drive.js` is the one-time OAuth setup script for Google Drive uploads.

## Environment Setup

Copy the example env files before running anything:

- Copy `back/.env.example` to `back/.env` and fill in your Supabase database URLs (`DATABASE_URL` and `DIRECT_URL`), Supabase project keys, and Google Drive folder ID.
- Copy `front/.env.example` to `front/.env` and fill in your `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` (`http://localhost:7171` for local dev).

For image uploads, you also need a `token.json` file for Google Drive. Put your Google OAuth `credentials.json` in the project root and run `node authorize-drive.js` once to generate `token.json` (or use `back/authorize.js` with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `back/.env`). Do not commit `.env`, `credentials.json`, or `token.json`.

## Running Locally

You can run the backend and frontend in two separate terminals:

1. Start the backend:
   - `cd back`
   - `npm install`
   - `npm run prisma:migrate` (first time, or after schema changes)
   - `npm run dev` (runs `nodemon server.js` on port `7171` by default, or `node server.js` without nodemon)
2. Start the frontend:
   - `cd front`
   - `npm install`
   - `npm run dev` (starts Vite at `http://localhost:5173` and proxies `/api` requests to the backend)

If you prefer running both from the repo root, `npm run install:all` installs dependencies in both folders and `npm run dev` starts both servers together. To run the backend unit tests, run `npm test` inside `back/`.

## Deployment

The frontend in `front/` is deployed on Vercel. Its `front/vercel.json` file rewrites `/api/*` requests to the Render backend URL and falls back to `/index.html` for client-side routes.

The backend in `back/` is deployed on Render. Render sets `PORT` automatically, runs `postinstall` (`prisma generate`), and starts the Express server (`node server.js`). Extra allowed frontend origins can be passed through the `FRONTEND_URL` env variable if needed.

## Known Issues and Things to Add

- Only Meneses Campus is listed right now (`front/src/lib/listing.js`), so support for other BulSU campuses still needs to be added.
- `front/vercel.json` points directly to the Render backend URL in its rewrite rule, so it has to be updated manually if the backend URL changes.
- Notifications and request counters poll the backend every 30 seconds instead of using live WebSockets.
- Google Drive image uploads rely on an OAuth `token.json` file, which needs to be re-authorized if the token expires or is revoked.
- Automated tests only cover parts of the backend (`back/src/lib/__tests__/`); there are no automated frontend tests yet.
