# PulseWorks AI

A responsive PulseWorks AI landing page, authentication flow, and React Hook Form task workspace backed by an Express + MongoDB API.

The dashboard also loads sample task suggestions from the public DummyJSON mock API using Axios. Use **Refresh suggestions** to fetch the latest sample data without reloading the page; this feed is separate from editable workspace tasks.

## Environment setup

From the project root, copy `pulseworks-ai-backend/.env.example` to `.env` and fill in your
MongoDB credentials and `MONGODB_URI`:

- `PORT` (default `5000`)
- `CORS_ORIGINS` (comma-separated frontend origins)
- `MONGODB_URI`
- `MONGODB_DB_NAME` (default `pulseworks`)
- `JWT_SECRET` (required; random, at least 32 characters)
- `ADMIN_EMAIL` (optional; the email address of the single administrator account)
- `GEMINI_API_KEY` (optional; required for the AI task assistant)
- `GEMINI_MODEL` (default `gemini-3.5-flash-lite`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` (optional; required for photo uploads)

The authenticated AI task assistant can find tasks by status, priority, assignee, or due date,
and propose task changes allowed for the current user's role. It asks for confirmation before
applying any change. Keep `GEMINI_API_KEY` and the Cloudinary credentials in the project-root
`.env`; do not add them to `VITE_` variables or commit them. Authenticated users can upload and
manage photos from the Photos page; photo files are stored in Cloudinary and their metadata in
MongoDB.

## Task roles

New accounts are employees by default. Employees can create tasks assigned to themselves, view
team tasks, and update the status of tasks assigned to them. Admins can create and assign tasks,
edit task details, change priority or status, reassign tasks, and delete tasks. The API enforces
these permissions; changing client-side controls does not grant access.

To configure the sole administrator, first register the account, then set `ADMIN_EMAIL` in the
project-root `.env` to that account's email address and restart the backend. Only that account is
treated as an admin; every other account is an employee, even if old MongoDB documents contain a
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

## Real-time collaboration

The Express HTTP server also hosts Socket.IO on the same port. Authenticated browser sessions
connect with the existing JWT; demo accounts do not open a socket. Socket.IO reconnects
automatically, and the dashboard indicates whether live updates are connected.

This project currently has no Team entity or membership controls. For this integration, every
registered account is treated as a member of the single shared workspace. The server joins an
authenticated account to that workspace, and task comment access follows the existing
workspace-wide task visibility. Task mutation permissions remain enforced by the existing REST
API: only admins can create/assign/edit/delete tasks, and employees can change the status of
their own assigned tasks.

### Socket events

| Direction | Event | Payload / behavior |
| --- | --- | --- |
| Client → server | `join_team` | Joins the authenticated user's shared workspace; no team ID is accepted. |
| Client → server | `join_task` | `{ taskId }`; checks the task exists before joining its workspace task room. |
| Client → server | `leave_task` | `{ taskId }`; leaves that task room. |
| Client → server | `send_comment` | `{ taskId, content }`; persists an authorized workspace comment and acknowledges `{ ok, comment }` or `{ ok: false, error }`. |
| Server → client | `task_created`, `task_assigned`, `task_updated`, `task_status_changed` | `{ task }`, serialized from the MongoDB task after an authorized REST mutation. |
| Server → client | `task_deleted` | `{ taskId }` after an admin deletes a task. |
| Server → client | `new_comment` | Persisted comment with author name and timestamp; delivered to members in the task room. |
| Server → client | `new_notification` | A persisted notification delivered only to its recipient's user room. |
| Server → client | `team_activity` | Persisted activity summary delivered to the shared workspace. |

Socket identity and room membership are derived from the verified JWT and current MongoDB user
record, never from client-supplied user or team IDs. Task create/update/delete broadcasts are
triggered by the existing HTTP routes, so REST validation and RBAC remain authoritative.

### Persisted data and HTTP endpoints

Mongoose creates the `Notification`, `TaskComment`, and `TeamActivity` collections and indexes
when first used. Notifications are available at `GET /api/notifications`; mark one read with
`PATCH /api/notifications/:id/read`. Recent shared activity is available at `GET /api/activity`.
Read and create task comments at `/api/tasks/:id/comments`; comment creation is also available
through the authenticated `send_comment` socket event. Assigned users receive one deduplicated
deadline notification when a task is due today or tomorrow; the server checks hourly.

## Run locally

Run all commands from the project root. The React app is in `pulseworks-ai-frontend/`, and the
Express API, database connection, and application entry point are in `pulseworks-ai-backend/`.

Install dependencies:

```sh
npm ci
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

## Deploy the frontend to Vercel

Connect the repository whose root contains `pulseworks-ai-frontend/` and
`pulseworks-ai-backend/` (not a surrounding workspace that only contains this repository as a
nested Git directory). Set Vercel's **Root Directory** to `pulseworks-ai-frontend`. Its
`vercel.json` builds the Vite app into `dist` and rewrites client-side routes to `index.html`,
so refreshing a React Router page does not return a Vercel 404. Set Vercel's Node.js version to
22.x.

Set the `VITE_API_URL` environment variable in Vercel to your Render service URL, for example
`https://your-service.onrender.com` without a trailing slash. Set it for each deployment
environment you use. This value is public and must not contain secrets.

## Deploy the backend to Render

Create a Render Blueprint from the same project repository. The root `render.yaml` installs
dependencies, builds the frontend, starts the API with `npm run server`, and checks
`/api/health`. It generates `JWT_SECRET` and prompts you to provide `MONGODB_URI`. The Render
service uses the repository root so its lockfile and frontend build are available to the backend.

Ensure your MongoDB provider permits connections from Render's outbound IP addresses. Do not
allow all source IPs to reach your production database.

Deploy Render first, then set `VITE_API_URL` in Vercel to the Render URL and deploy the
frontend. Afterward, set `CORS_ORIGINS` on Render to the exact frontend origin, such as
`https://your-app.vercel.app`. Include any custom frontend domain as well. This also allows the
app's Socket.IO connection; the backend's default CORS origins are localhost-only.

For admin access, deploy with `ADMIN_EMAIL` unset, then register the account through the
deployed app. Set `ADMIN_EMAIL` on Render to that account's email and restart the service. The
backend refuses to start if the configured admin account does not exist.

Set `GEMINI_API_KEY` and the three Cloudinary variables on Render if you want AI assistance and
photo uploads. These are optional for starting the API.

## Run the backend with Docker

The backend Dockerfile builds an API-only container. From the project root, run:

```sh
docker build -t pulseworks-ai-backend ./pulseworks-ai-backend
docker run --rm --name pulseworks-ai-backend --env-file .env -p 5000:5000 pulseworks-ai-backend
```

The frontend remains a separate deployment and should use the container's public URL as
`VITE_API_URL`.
