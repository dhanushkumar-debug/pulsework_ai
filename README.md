# PulseWorks AI

A responsive PulseWorks AI landing page, authentication flow, and React Hook Form task workspace backed by an Express + MongoDB API.

The dashboard also loads sample task suggestions from the public DummyJSON mock API using Axios. Use **Refresh suggestions** to fetch the latest sample data without reloading the page; this feed is separate from editable workspace tasks.

## Environment setup

Copy `.env.example` to `.env` and fill in your MongoDB credentials and `MONGODB_URI`:

- `PORT` (default `5000`)
- `CORS_ORIGINS` (comma-separated frontend origins)
- `MONGODB_URI`
- `MONGODB_DB_NAME` (default `pulseworks`)
- `JWT_SECRET` (required; random, at least 32 characters)
- `ADMIN_EMAIL` (optional; the email address of the single administrator account)
- `GEMINI_API_KEY` (required for the AI task assistant)
- `GEMINI_MODEL` (default `gemini-3.5-flash-lite`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` (required for photo uploads)

The authenticated AI task assistant can find tasks by status, priority, assignee, or due date,
and propose task changes allowed for the current user's role. It asks for confirmation before
applying any change. Keep `GEMINI_API_KEY` and the Cloudinary credentials in the server `.env`; do not add
them to `VITE_` variables or commit them. Authenticated users can upload and manage photos from
the Photos page; photo files are stored in Cloudinary and their metadata in MongoDB.

## Task roles

New accounts are employees by default. Employees can create tasks assigned to themselves, view
team tasks, and update the status of tasks assigned to them. Admins can create and assign tasks,
edit task details, change priority or status, reassign tasks, and delete tasks. The API enforces
these permissions; changing client-side controls does not grant access.

To configure the sole administrator, first register the account, then set `ADMIN_EMAIL` in the
server `.env` to that account's email address and restart the backend. Only that account is treated
as an admin; every other account is an employee, even if old MongoDB documents contain a
`role: 'admin'` field. If `ADMIN_EMAIL` is unset, there is no admin. The server refuses to start if
the configured email is invalid or doesn't match an existing account. Changing this setting
transfers admin access to another account. Newly created tasks are linked to user accounts; legacy
tasks can be assigned to an employee from the admin dashboard.

When migrating from an older setup, replace `ADMIN_USER_ID` in `.env` with `ADMIN_EMAIL`; the
backend reports an error if only the old setting is present.

The API uses Helmet security headers, a 10 KB JSON request limit, and rate limits on
authentication and AI requests. `CORS_ORIGINS` should contain only trusted frontend origins;
when unset, only localhost Vite origins are allowed. Generate a unique `JWT_SECRET` for each
environment; the server will refuse to start with a missing, placeholder, or short secret.

## Run locally

Install dependencies:

```sh
npm install
```

Start the Express + MongoDB API server (port `5000`):

```sh
npm run dev:server
```

In a second terminal, start the Vite frontend (port `5173`):

```sh
npm run dev
```

## Production checks

```sh
npm run build
npm run lint
```
