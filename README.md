# EduLearn LMS

EduLearn LMS is a full-stack Learning Management System. Students can sign up,
manage courses, track progress, submit assignments, earn certificates, and plan
a weekly study schedule — all backed by a live MongoDB database.

## Features

- Secure email/password sign-up and login (JWT auth, bcrypt hashing)
- Interactive dashboard with live learning stats
- Course management with progress tracking (auto-issues a certificate at 100%)
- Assignment tracking with Pending / Submitted / Overdue statuses
- Downloadable completion certificates
- Weekly study schedule with completion toggles
- Account settings with editable profile
- Fully responsive: desktop sidebar collapses to a mobile drawer

## Tech Stack

- **Frontend:** React 19, Vite, React Router, lucide-react icons
- **Backend:** Node.js, Express 5, Mongoose, MongoDB
- Every API route is authenticated and scoped to the signed-in user.

## Project Structure

```text
api/index.js          # Vercel serverless entry that serves the Express API
backend-final/
  app.js              # Express app (security, routes, error handling)
  server.js           # Local server entry (listens on PORT, default 5000)
  config/             # MongoDB connection
  controllers/        # auth + owner-scoped resource controllers
  middleware/         # auth (JWT), validation, rate limiting, errors
  models/             # User, Course, Assignment, Certificate, StudySession
  routes/             # auth and resource routers
  utils/              # ApiError, ApiResponse, asyncHandler, logger
src/
  components/         # route guards
  context/            # auth context (session + profile)
  hooks/              # shared per-user data hook (calls the API)
  lib/                # fetch wrapper for the API
  pages/              # Dashboard, Courses, Assignments, Certificates, Schedule, Settings
vercel.json           # Vercel build, API rewrite and security headers
```

## Environment Variables

- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — secret used to sign auth tokens
- `CORS_ORIGIN` — optional comma-separated list of extra allowed origins

In local development these are read from `.env.development.local` at the repo root.

## Development

Run the API and the Vite dev server together:

```bash
npm install
npm run dev:api   # Express API on http://localhost:5000
npm run dev       # Vite frontend on http://localhost:5173 (proxies /api to the API)
```

## Deployment

Deployed with Vercel as a single project:

- Vite builds the frontend to `dist/`.
- `api/index.js` exposes the Express app as a serverless function.
- `vercel.json` rewrites `/api/*` to the function and all other routes to
  `index.html` for client-side routing.

## Developer

**Neha Malviya** — B.Tech Computer Science Engineering
