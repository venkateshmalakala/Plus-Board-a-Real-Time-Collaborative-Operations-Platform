# PulseBoard Backend (Redis-focused)

A minimal backend implementation for PulseBoard demonstrating core Redis features and simple REST API behavior.

## Project layout

The repository root includes:
- `package.json` / `package-lock.json`
- `Dockerfile`
- `docker-compose.yml`
- `.env.example`
- `src/` containing the Express server and routes

## Requirements

- Node.js 18+ / 20+
- npm
- Redis (local or via Docker)

## Setup

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Install dependencies:

```bash
npm install
```

## Run locally

### Start only the API

```bash
npm start
```

By default the API listens on `PORT=4000`. To use a different port, set `PORT` first:

```bash
$env:PORT='4001'; npm start
```

### Start worker processes

```bash
npm run worker
npm run stream-worker
```

### Run with Docker Compose

```bash
docker compose up --build
```

This brings up:
- `api` on port `4000`
- `redis`
- `worker`
- `stream_worker`

## Environment

The example file includes:

```env
REDIS_URL=redis://localhost:6379
PORT=4000
SESSION_TTL=3600
```

## API reference

### Health

- `GET /health`
- Response: `{ "ok": true }`

### Auth

- `POST /auth/login`
- Body: `{ "user_id": "user123" }`
- Response: `{ "session_token": "<uuid>" }`

### Workspaces

- `GET /workspaces/:id/members`
- Response: array of member IDs, e.g. `[]` or `["user1","user2"]`

- `POST /workspaces/:id/members`
- Body: `{ "user_id": "user123" }`
- Response: `{ "ok": true }`

- `DELETE /workspaces/:id/members/:userId`
- Response: `{ "ok": true }`

- `POST /workspaces/:id/invite/:userId/accept`
- Response: `{ "ok": true }`

### Channels

- `POST /channels/:id/message`
- Body: `{ "from": "user123", "text": "Hello" }`
- Response: `{ "ok": true }`

- `POST /channels/:id/typing`
- Body: `{ "from": "user123" }`
- Response: `{ "ok": true }`

### Analytics

- `GET /analytics/trending?n=10`
- Response: array of trending channel objects, e.g. `[{ "id": "channel1", "score": 12 }]`

- `POST /analytics/dau/:date`
- Body: `{ "user_id": "user123" }`
- Response: `{ "ok": true }`

- `GET /analytics/dau/:date`
- Response: `{ "date": "2026-05-30", "dau": 5 }`

- `POST /analytics/geo/:userId`
- Body: `{ "lon": -122.42, "lat": 37.77 }`
- Response: `{ "ok": true }`

- `GET /analytics/geo/nearby?lon=-122.42&lat=37.77&radius=5`
- Response: array of user IDs near that location, e.g. `["user123","user456"]`

### Presence

- `POST /presence/:userId/online`
- Response: `{ "ok": true }`

- `POST /presence/:userId/offline`
- Response: `{ "ok": true }`

- `GET /presence`
- Response: array of online user IDs, e.g. `["user123"]`

- `GET /presence/:userId`
- Response: `{ "online": true }` or `{ "online": false }`

### Users

- `POST /users/:id/profile`
- Body: profile fields like `{ "name": "Alice", "email": "alice@example.com" }`
- Response: `{ "ok": true }`

- `GET /users/:id/profile`
- Response: profile object (hash fields), e.g. `{ "name": "Alice", "email": "alice@example.com" }`

- `POST /users/:id/attendance/:yyyy_mm/:day`
- Response: `{ "ok": true }`

- `GET /users/:id/attendance/:yyyy_mm/:day`
- Response: `{ "active": true }` or `{ "active": false }`

- `GET /users/:id/attendance/:yyyy_mm`
- Response: `{ "active_days": 12 }`

### Tasks

- `POST /tasks/enqueue`
- Body: any JSON payload
- Response: `{ "ok": true }`

- `POST /tasks/daily_digest`
- Response: `{ "ok": true }`
- Failure response if already running: `{ "error": "already_running" }`

## Notes

- This is a prototype backend demonstrating Redis usage patterns.
- Production usage should add validation, auth, logging, and persistence.

## Example requests

### Login

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"user_id":"user123"}'
```

### Add a workspace member

```bash
curl -X POST http://localhost:4000/workspaces/ws1/members \
  -H "Content-Type: application/json" \
  -d '{"user_id":"user123"}'
```

### Send a channel message

```bash
curl -X POST http://localhost:4000/channels/general/message \
  -H "Content-Type: application/json" \
  -d '{"from":"user123","text":"Hello world"}'
```

### Read trending channels

```bash
curl http://localhost:4000/analytics/trending?n=5
```

### Mark presence online

```bash
curl -X POST http://localhost:4000/presence/user123/online
```

### Get presence list

```bash
curl http://localhost:4000/presence
```
