# HireMate

HireMate is a React/Vite recruitment platform backed by Express, MongoDB, and Mongoose. The client and server are separate npm projects.

For a plain-language guide to using HireMate, see [USER_WORKFLOW.md](./USER_WORKFLOW.md).

## Local setup

1. Install Node.js 20 or newer and run MongoDB locally or provision a MongoDB database.
2. In `server`, copy `.env.example` to `.env`, set `MONGODB_URI` and a long random `JWT_SECRET`, then run `npm install` and `npm run dev`.
3. In `client`, copy `.env.example` to `.env`, run `npm install` and `npm run dev`.
4. Open the Vite URL (normally `http://localhost:5173`).

The server listens on port 5000 by default. `CLIENT_URL` accepts a comma-separated list of allowed browser origins. The client uses `VITE_API_URL` as the API origin and appends `/api`.

## Optional integrations

- Groq: set `GROQ_API_KEY` and optionally `GROQ_MODEL` for job description generation, interview questions, resume analysis, and matching.
- Cloudinary: set all three `CLOUDINARY_*` values for resume storage.
- Email: set `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, and `EMAIL_FROM`. The API starts without SMTP configured; notifications then cannot be delivered.
- Google sign-in: create a Google Identity Services OAuth web client and set the same client ID as `GOOGLE_CLIENT_ID` in the server and `VITE_GOOGLE_CLIENT_ID` in the client build environment. Add the deployed client origin to the OAuth allowed JavaScript origins. The server validates each credential with Google and checks audience, issuer, expiry, and verified email before issuing its own HTTP-only session cookie.
- Password recovery: configure SMTP and `CLIENT_URL`; reset tokens are random, stored as SHA-256 hashes, expire in 30 minutes, and are single-use. Password changes invalidate existing HireMate sessions.
Never commit `.env` files. Production deployments must use HTTPS, a strong private JWT secret, a managed MongoDB URI, and the deployed client origin in `CLIENT_URL`.

## API overview

All API endpoints are under `/api` and return JSON. Health check: `GET /api/health`. Authentication uses an HTTP-only cookie; `GET /api/auth/me` restores the current session and `PATCH /api/auth/me` updates allowed profile fields. Public registration accepts `candidate` and `recruiter` roles only.

| Area | Routes |
| --- | --- |
| Authentication | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me` |
| Account security | `/auth/google`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/password`, `/auth/avatar` |
| Jobs | `/jobs` and recruiter-owned `/jobs/mine` routes |
| Applications | `/applications` and `/applications/mine`, recruiter application routes |
| Resumes and AI | `/resumes/mine`, `/resumes/upload`, `/resume-analysis`, `/job-matches` |
| Interviews | `/interviews`, `/interview-schedules` |
| Notifications | `/notifications` (authenticated, recipient-scoped) |
| Admin | `/admin/overview`, `/admin/users`, `/admin/jobs`, recruiter verification (admin-only) |

Candidates can attach a previously uploaded resume to an application. Recruiters can request a signed Cloudinary URL only for applications on jobs they own; access expires after five minutes. Cloudinary must be configured for uploads and resume downloads.

Admin access must be granted through a trusted database operation; public signup cannot create administrators. Admin API mutations validate the current database role on every request.

## Deployment

Deploy `server` as a Node service with `npm start`, and `client` as a static Vite site built with `npm run build`. Configure the variables above in the hosting provider. Set `VITE_API_URL` at client build time to the server origin, and set `CLIENT_URL` on the server to the deployed client origin(s). Use HTTPS so secure authentication cookies are sent. Reminder instances coordinate through MongoDB-backed atomic claims.

## Verification

Run `npm run lint`, `npm run build`, and `npm test` in `client`. Run `npm test` in `server` for backend unit tests. The API integration suite is enabled only when `MONGODB_TEST_URI` points to localhost and a database named `hiremate_test` or ending in `_test`; remote hosts are rejected, it never falls back to `MONGODB_URI`, refuses an identical URI, and drops only the explicitly named local test database. Copy `server/.env.test.example` to a local test environment file or set the variable in the shell. Full external integration tests also need test credentials for services under test.

Interview reminders are claimed atomically in MongoDB, so separate server instances coordinate their work. A lease expires after five minutes and failed sends retry after five minutes. SMTP cannot provide exactly-once delivery: a process crash after the mail provider accepts a message but before MongoDB records it can still lead to a duplicate after the lease expires. Use provider-side idempotency or a durable queue with provider acknowledgements if that failure window must be eliminated.

Server startup requires `MONGODB_URI` and a `JWT_SECRET` of at least 32 characters. In production, `CLIENT_URL` must contain deployed HTTPS origin(s), and secure cookies are enforced. Set `COOKIE_SAME_SITE=none` only when the client and API are cross-site; it also requires secure cookies.
