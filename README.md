# PulseWorks AI

A responsive PulseWorks AI landing page, authentication flow, and React Hook Form task workspace backed by an Express + MongoDB API.

## Environment setup

Copy `.env.example` to `.env` and fill in your MongoDB credentials and `MONGODB_URI`:

- `PORT` (default `5000`)
- `CORS_ORIGINS` (comma-separated frontend origins)
- `MONGODB_URI`
- `MONGODB_DB_NAME` (default `pulseworks`)
- `JWT_SECRET`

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
