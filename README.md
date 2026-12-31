# ForeCastBetz

An analyzer for weather markets on Kalshi. You send it a market and a date. It fetches the market data from Kalshi and the weather forecast from NWS/NOAA in parallel, then asks a separate AI service, over gRPC, how the market's odds compare with the forecast.

This is a learning project. The aim is to learn, by building, how a backend handles slow work asynchronously:

- **Job queues** with BullMQ and Redis, including parent/child flows, retries, rate limits and idempotent jobs
- **gRPC** between services, with a `.proto` contract and deadlines
- **The async request pattern**: return `202 Accepted` right away and let the client check the status
- **Structured logging** with Pino, so one ID follows a request across every service
- **A software factory**: specs, contracts, tests and CI that let an AI agent build features safely

> **Status:** early development. The system design is done; the code is being built in phases (see [Roadmap](#roadmap)).

---

## Architecture

```mermaid
flowchart LR
    C[Client] -- "POST /analysis → 202 {id}<br/>GET /analysis/:id → status" --> API[Express API]
    API -- "insert job: queued" --> DB[(MongoDB<br/>jobs, analyses)]
    API -- "add flow" --> Q

    subgraph Q[BullMQ · queue Redis · noeviction]
        MF[market-fetch<br/>child]
        FF[forecast-fetch<br/>child]
        AN[analyze<br/>parent]
    end

    MF --> MW[Market worker<br/>own rate limit]
    FF --> FW[Forecast worker<br/>own rate limit]
    MW -- "fetch market" --> K[Kalshi API]
    FW -- "fetch forecast" --> N[NWS / NOAA]
    MW & FW <--> RC[(Redis cache<br/>60s TTL)]

    AN -- "both children done,<br/>parent unlocks" --> AW[Analysis worker]
    AW -- "Analyze() · 5s deadline" --> AI[AI Analysis service<br/>gRPC server]
    AW -- "write result: done / failed" --> DB
```

The full diagram is in [`backend/system-design/analysis-pipeline-flows.drawio`](backend/system-design/analysis-pipeline-flows.drawio). It opens in [draw.io](https://app.diagrams.net) or the VS Code Draw.io extension.

### How a request flows

1. The client sends `POST /analysis` with a `market_id` and a `date`.
2. The API saves a job with status `queued` in MongoDB and returns `202 { id }` straight away.
3. The API adds a **BullMQ flow** of 3 jobs: 2 children (`market-fetch`, `forecast-fetch`) and 1 parent (`analyze`).
4. The two fetch workers run **in parallel**. Each has its own rate limit, and each checks the Redis cache (60s TTL) before calling its external API.
5. When both children finish, the parent job unlocks. The analysis worker reads the children's results and calls the AI service's `Analyze()` over gRPC, with a **5 second deadline**.
6. The worker writes the result to MongoDB as `done` or `failed`.
7. The client polls `GET /analysis/:id` until the status is `done` or `failed`.

### Design decisions

| Decision | Why |
| --- | --- |
| `202 Accepted` and polling | Analysis calls two external APIs and an AI model. Holding the HTTP request open for that long is fragile. |
| Parent/child flow | The two fetches don't depend on each other, so they run in parallel. The parent runs only when both have results. |
| `failParentOnFailure` on fetch jobs | If a fetch fails all its retries, the analysis can't succeed, so the parent fails right away instead of waiting forever. |
| Job IDs built from `market_id + date` | Retries and duplicate requests are **idempotent**: the same analysis is never queued twice. |
| Two separate Redis instances | BullMQ needs `maxmemory-policy noeviction`, or Redis may delete queued jobs. A cache needs the opposite, eviction (for example `allkeys-lru`). One Redis can't be configured for both. |
| A rate limit per worker | Kalshi and NWS have different limits, so each worker enforces its own. |
| gRPC for the AI service | A typed contract (`.proto`), fast binary transport and built-in deadlines between internal services. |
| Private network | Only the Express API is public. Redis, MongoDB, the workers and the AI service are reachable only inside the network. |

---

## Tech stack

| Area | Tool |
| --- | --- |
| Runtime | Node.js 22 |
| HTTP API | Express |
| Database | MongoDB with Mongoose |
| Queue | BullMQ on Redis |
| Cache | Redis, a separate instance |
| Service-to-service | gRPC (`@grpc/grpc-js`, `@grpc/proto-loader`) |
| Logging | Pino, `pino-http`, `pino-pretty` in development |
| Testing | Vitest, Supertest |
| Code quality | ESLint, Prettier |
| Local infrastructure | Docker Compose |
| CI | GitHub Actions |
| Data sources | [Kalshi API](https://docs.kalshi.com), [NWS API](https://www.weather.gov/documentation/services-web-api) |

---

## Project structure

Planned layout. Folders fill in as each phase is built.

```text
ForeCastBetz/
├── backend/
│   ├── app.js              # Builds the Express app (no listen, so tests can import it)
│   ├── server.js           # Starts the HTTP server
│   ├── config/             # Env loading, Pino logger, Mongo and Redis connections
│   ├── routes/             # Express routes
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Validation, error handling, request logging
│   ├── services/           # Kalshi and NWS clients, cache, gRPC client
│   ├── queues/             # Queue definitions and the flow producer
│   ├── workers/            # market, forecast and analysis workers
│   ├── models/             # Mongoose models
│   └── system-design/      # Architecture diagrams
├── ai-service/             # Separate gRPC server
│   └── proto/analysis.proto
├── docs/specs/             # One spec per feature (software factory input)
├── docker-compose.yml      # MongoDB, queue Redis, cache Redis
└── CLAUDE.md               # Context and rules for AI agents
```

---

## Getting started

> Parts that aren't built yet are marked *(planned)*.

### Prerequisites

- [Node.js](https://nodejs.org) 22 or later
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) for MongoDB and Redis
- Git

### Setup

```bash
git clone https://github.com/TheDonRay/ForeCastBetz.git
cd ForeCastBetz/backend
npm install
# create backend/.env with the variables below
docker compose up -d          # starts MongoDB (both Redis instances are planned)
npm run dev                   # starts the API with nodemon
```

### Environment variables

Only `PORT`, `LOG_LEVEL` and `MONGO_URI` are used so far. The rest are planned. `MONGO_URI` is required.

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port for the API |
| `LOG_LEVEL` | `info` | Pino log level |
| `MONGO_URI` | `mongodb://127.0.0.1:27018/forecastbetz` | MongoDB connection (Docker Compose uses port 27018) |
| `QUEUE_REDIS_URL` | `redis://localhost:6379` | Redis for BullMQ (noeviction) |
| `CACHE_REDIS_URL` | `redis://localhost:6380` | Redis for the cache (60s TTL) |
| `KALSHI_BASE_URL` | `https://api.elections.kalshi.com/trade-api/v2` | Kalshi API |
| `NWS_USER_AGENT` | `ForeCastBetz (you@example.com)` | NWS requires a User-Agent that identifies your app |
| `AI_SERVICE_ADDR` | `localhost:50051` | gRPC address of the AI service |

Set these in `backend/.env`, and never commit that file. Tests don't need it, but they do need the MongoDB container running.

---

## API *(planned)*

### `POST /analysis`

Starts an analysis.

```json
{ "market_id": "KXHIGHNY-26DEC22-T45", "date": "2026-12-22" }
```

Response: `202 Accepted`

```json
{ "id": "6765f1c2a9e4b1d2c3f4a5b6", "status": "queued" }
```

### `GET /analysis/:id`

Returns the analysis status, and the result once it is `done`.

```json
{
  "id": "6765f1c2a9e4b1d2c3f4a5b6",
  "status": "done",
  "result": { "...": "shape defined by analysis.proto" }
}
```

Statuses: `queued` → `running` → `done` or `failed`

---

## Logging

Every service logs JSON through one shared Pino logger in `config/logger.js`.

- `pino-http` logs each request with its method, status, duration and request ID.
- Each worker uses a child logger with its `queue` name, and adds `jobId` and `analysisId` inside a job.
- The `analysisId` goes to the AI service in the gRPC metadata, so the AI service logs it too.
- Secrets and auth headers are removed with Pino's `redact` option.

**Filter the logs on one `analysisId` to see the whole request in order:** API → both fetch workers → analysis worker → AI service.

`console.log` is not allowed. ESLint's `no-console` rule enforces this.

---

## Software factory

This project is built partly by AI agents. Each feature goes through the same pipeline, and automated checks decide whether the result is acceptable.

```text
spec → plan → branch → code → tests + lint (CI) → code review → merge
```

| Part | Where | What it does |
| --- | --- | --- |
| Specs | `docs/specs/` | One file per feature, with its goal and testable acceptance criteria |
| Context | `CLAUDE.md` | Architecture, commands and rules every agent must follow |
| Contracts | OpenAPI spec, `analysis.proto` | Code is checked against these, not against guesses |
| Checks | ESLint, Prettier, Vitest, Supertest | Nothing merges unless they pass |
| CI | `.github/workflows/` | Runs lint, unit tests and integration tests on every PR |
| Shared agent settings | `.claude/settings.json` | Hooks and permissions, committed so every clone has the same setup |
| Feedback | `CLAUDE.md` and tests | Every agent mistake becomes a new rule or test so it can't happen again |

Agents write the boilerplate: setup, CRUD, tests and CI. The core learning code, the BullMQ flow and the gRPC client and server, is written by hand.

---

## Roadmap

- [x] **System design**: architecture and job flow diagram
- [x] **Phase 0: Setup**: npm project, Express, the `app.js`/`server.js` split, Pino logger, Prettier
- [x] **Phase 1: API with in-memory data**: `POST /analysis` returns 202, `GET /analysis/:id`
  - [x] Service: create and look up analysis in an in-memory `Map`
  - [x] Controller: `postAnalysis` (202, 400) and `getAnalysisById` (200, 404)
  - [x] Routes: router mounted at `/analysis`
  - [x] Test all four responses: 202, 400, 200, 404
- [ ] **Software factory** - In Progress: ESLint, Vitest and Supertest, GitHub Actions CI, `CLAUDE.md`, specs, `.claude/settings.json`
- [x] **Phase 2: MongoDB**: Docker Compose and a Mongoose analysis model
- [ ] **Phase 3: Queue**: BullMQ flow with parent and child jobs, `failParentOnFailure`, idempotent job IDs
- [ ] **Phase 4: Fetch workers**: Kalshi and NWS clients, per-worker rate limits, Redis cache with 60s TTL
- [ ] **Phase 5: gRPC**: `analysis.proto`, the AI service, `Analyze()` with a 5s deadline
- [ ] **Phase 6: Hardening**: retries with backoff, graceful shutdown, Bull Board dashboard

---

## Disclaimer

This is an educational project. Its analysisso are not financial advice. Prediction markets carry real financial risk.
