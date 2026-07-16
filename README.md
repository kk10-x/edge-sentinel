# edge-sentinel

A stateful rate-limiting and bot-scoring layer for edge compute, built on **Akamai
EdgeWorkers + EdgeKV** — with a live local demo (no Akamai account required) showing
the same logic protecting a demo login endpoint in real time.

Most public EdgeWorkers examples are stateless "hello world" scripts (cache-header
tweaks, A/B redirects). This project uses **EdgeKV for real stateful security logic**
— sliding-window request counters per client fingerprint — the same mechanic behind
Akamai's App & API Protector / Bot Manager products, not just edge caching.

## Tech stack
- **Edge logic (production path):** Akamai EdgeWorkers (JS) + EdgeKV
- **Local demo:** Node.js + Express (edge-simulator middleware + demo origin)
- **Real-time layer:** Socket.io (WebSocket push from server to dashboard)
- **Dashboard:** React + Vite + Recharts
- **Load generation:** Node script simulating attacker vs. normal traffic

## Architecture

```
                 ┌─────────────────────┐
   client ──────▶│  edge layer          │
                 │  (EdgeWorker in prod  │──▶ shared rate-limit engine
                 │   / Express mw local) │    (sliding window, per
                 └──────────┬───────────┘     IP+UA fingerprint)
                             │                        │
                     allow/block                 get/put state
                             │                        ▼
                             ▼                 EdgeKV (prod) /
                 ┌─────────────────────┐       in-memory store (local)
                 │  demo origin         │
                 │  (fake /login)       │
                 └─────────────────────┘
                             │
                       event emitted
                             ▼
                 ┌─────────────────────┐
                 │  stats service        │──WebSocket──▶  React dashboard
                 │  (Socket.io)          │                (live charts,
                 └─────────────────────┘                 top offenders,
                                                          request stream)
```

The rate-limit algorithm itself (`shared/rateLimitEngine.js`) is a single
dependency-free module used by **both** the production EdgeWorker and the local
Express simulator — the only thing that differs between environments is the
key-value store it's backed by (EdgeKV in production, an in-memory `Map` locally).
This means the local demo runs the exact same security logic that would run at
Akamai's edge, without needing an Akamai account to try it.

**Why this stack:** the design requires state to live at the edge (per-client
counters checked before the origin is hit), which is exactly what EdgeKV is for.
Since EdgeKV isn't locally emulated, the shared-engine approach was the only way to
get a genuinely faithful demo without requiring Akamai infrastructure just to run it.

## Key features
- Sliding-window rate limiting per IP + User-Agent fingerprint (20 req/60s threshold)
- Real EdgeWorkers + EdgeKV integration code, deployable to an actual Akamai property (see [DEPLOY.md](DEPLOY.md))
- Live dashboard: traffic-over-time chart (allowed vs. blocked), top-offenders table, real-time request stream — all pushed over WebSocket, not polled
- Load-test script that simulates attacker and normal traffic side by side, so the dashboard's behavior is easy to demo

## Setup / run

```bash
npm run install:all

# terminal 1 — local edge simulator + demo origin + stats service
npm run server

# terminal 2 — dashboard
npm run dashboard

# terminal 3 — generate traffic to watch the dashboard react
npm run load-test
```

Dashboard: http://localhost:5173
Demo origin health check: http://localhost:4000/health

## Deploying to real Akamai infrastructure

The `edgeworker/` code is written against the actual EdgeWorkers + EdgeKV APIs
and is deployable to a real Akamai property — see [DEPLOY.md](DEPLOY.md) for the
full process (bundling, EdgeKV namespace setup, activation).

## Why I built this

I wanted a project that went past a toy EdgeWorkers demo and actually used EdgeKV
for stateful logic — the same shape of problem as Akamai's own security products —
while still being something a reviewer can run and see working in under two minutes
without needing an Akamai account.
