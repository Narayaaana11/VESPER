# VESPER Staging & Production Deployment Architecture

**Document Version:** 1.0.0  
**Effective Date:** October 2026  
**Status:** APPROVED ARCHITECTURAL SPECIFICATION  
**Scope:** `launchpad/` SaaS Web Portal, API Gateway, MongoDB Atlas, Stripe Webhooks, and Client Pairing Service  

---

## 1. Executive Summary & Deployment Decision

The VESPER SaaS portal (`launchpad/`) serves two distinct critical functions:
1. **Public Marketing, Documentation & User Portal:** High-speed server-side rendered (SSR) React 19 pages for pricing, signup, account management, and billing dashboards.
2. **Real-Time API & Device Gateway:** High-frequency authentication token issuance, cryptographic workstation pairing (`vdesk_`), quota validation, and Stripe webhook ingestion.

### Architectural Decision: Persistent Node.js Container (`NITRO_PRESET=node-server`) vs Edge Workers

| Dimension | Edge Workers (Cloudflare Workers / Vercel Edge) | Persistent Node.js Container (Render / Railway / AWS ECS / Fly.io) | Architectural Verdict & Recommendation |
| :--- | :--- | :--- | :--- |
| **MongoDB Atlas Connectivity** | Serverless cold-start churn. Every edge invocation establishes new TLS TCP or HTTP Data API connections. Unpooled connection storms risk exhausting Atlas connection limits. | **Persistent Connection Pool.** Single `MongoClient` pool (`minPoolSize: 2`, `maxPoolSize: 10`) maintained across all requests. Ping latency: **21–26 ms** with zero connection overhead. | **WINNER: Persistent Node.js Container.** Mandatory for direct MongoDB driver stability and high-concurrency atomic CAS operations. |
| **Stripe Webhook Concurrency** | Fast cold invocation, but lacks native background task persistence and reliable lock primitives without external distributed coordination (e.g. KV / Durable Objects). | Direct Node.js runtime with native `crypto.timingSafeEqual` and transactional database updates in a single execution context. | **WINNER: Persistent Node.js Container.** |
| **Edge CDN Static Acceleration** | Native global edge distribution for static bundles. | Can be fronted by Cloudflare CDN (Standard Free/Pro proxy) with 100% cache hit ratio for static JS/CSS assets while routing `/api/*` to Node container. | **PARITY.** Cloudflare DNS + CDN proxying in front of a Node.js container provides the best of both worlds. |
| **Build & Bundle Portability** | Vendor lock-in to Cloudflare `workerd` runtime, requiring mock shims for Node builtins (`crypto`, `net`, `tls`). | Standard Node.js v20+ ESM bundle (`.output/server/index.mjs`) runnable in any container, Docker, VPS, or cloud PaaS. | **WINNER: Persistent Node.js Container.** |

**Decision:** Deploy the VESPER SaaS Web Gateway as a **Persistent Node.js Container (`node-server` Nitro preset)** fronted by **Cloudflare CDN** for global edge caching of static assets.

---

## 2. Production Container Specification & Runtime Environment

### 2.1 Hardware Sizing & Capacity Limits
For the private beta (up to 500 active subscribers and 2,500 desktop devices):
- **CPU:** 1 Dedicated or Burstable vCPU (x86_64 or arm64).
- **RAM:** 1,024 MB (1 GB). The production SSR bundle + MongoDB client operates under ~120 MB resident set size (RSS).
- **Node.js Runtime:** Node.js v20.18+ LTS or v22.x LTS.
- **Process Supervisor:** `pm2`, `dumb-init`, or native container orchestrator (Docker/Kubernetes).

### 2.2 Production Dockerfile
The following multi-stage Dockerfile builds and runs the standalone Node.js server:

```dockerfile
# Stage 1: Build & Bundle
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies with frozen lockfile
COPY package*.json ./
RUN npm ci

# Copy application source
COPY . .

# Set production environment flags for optimal SSR minification
ENV NODE_ENV=production
ENV NITRO_PRESET=node-server

# Build static client assets and SSR Node server
RUN npm run build

# Stage 2: Minimal Runtime Container
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV HOST=0.0.0.0

# Create non-root system user for security
RUN addgroup --system --gid 1001 vespergroup && \
    adduser --system --uid 1001 vesperuser

# Copy built server output and public client assets
COPY --from=builder --chown=vesperuser:vespergroup /app/.output ./.output
COPY --from=builder --chown=vesperuser:vespergroup /app/node_modules ./node_modules
COPY --from=builder --chown=vesperuser:vespergroup /app/package.json ./package.json

USER vesperuser

EXPOSE 8080

# Health check against built-in readiness endpoint
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:8080/api/health?ready=1 || exit 1

CMD ["node", ".output/server/index.mjs"]
```

---

## 3. Database Architecture & Atlas Connection Lifecycle

### 3.1 Connection Pool Configuration
The MongoDB Atlas connection in `launchpad/src/server/mongodb.ts` is configured for enterprise reliability:

```typescript
const client = new MongoClient(uri, {
  maxPoolSize: 10,
  minPoolSize: 2,
  maxIdleTimeMS: 60000,
  connectTimeoutMS: 10000,
  serverSelectionTimeoutMS: 5000,
  retryWrites: true,
  retryReads: true,
  w: "majority"
});
```

### 3.2 Automated Schema & Index Verification
Upon server startup, the database service automatically verifies and builds necessary unique indexes:
- `users`: `email` (unique index), `stripeCustomerId` (sparse unique index).
- `sessions`: `tokenHash` (unique index), `userId` (index), `expiresAt` (TTL index).
- `devices`: `deviceTokenHash` (unique index), `userId` (index).
- `pairing_codes`: `code` (unique index), `expiresAt` (TTL index).

### 3.3 Atomic Concurrency & State Guarantees
All sensitive billing and quota operations enforce atomic Compare-And-Swap (CAS) updates:
- **Workstation Pairing Codes:** Atomically marked `consumed: true` with `findOneAndUpdate({ code, consumed: false, expiresAt: { $gt: now } })`. Competing processes cannot reuse or hijack pairing codes.
- **Cloud Token Quota Deductions:** Executed using `$inc: { "usage.cloudTokensUsed": amount }` with filter `cloudTokensUsed: { $lte: limit - amount }` to prevent overdrafts.

---

## 4. Health Checks, Readiness Probes & Observability

### 4.1 Endpoint Contract: `/api/health`
The application gateway exposes `/api/health` supporting both liveness and readiness monitoring:

#### Liveness Probe (`GET /api/health`):
Returns immediate HTTP 200 with server process uptime and memory usage.

```json
{
  "status": "ok",
  "service": "vesper-saas-gateway",
  "version": "1.0.0",
  "timestamp": "2026-10-28T16:00:00.000Z",
  "uptimeSeconds": 1420
}
```

#### Readiness Probe (`GET /api/health?ready=1`):
Executes an active `admin.ping()` against MongoDB Atlas cluster:
- **HTTP 200 OK:** If MongoDB connection is active and ping latency is within normal thresholds (<200ms).
- **HTTP 503 Service Unavailable:** If database connectivity is degraded or disconnected.

```json
{
  "status": "ok",
  "ready": true,
  "database": {
    "connected": true,
    "latencyMs": 24,
    "cluster": "vesper"
  }
}
```

---

## 5. Reverse Proxy & Cloudflare CDN Architecture

```
[Desktop App / Web Browser]
            |
            | HTTPS (TLS 1.3)
            v
[Cloudflare Edge Network / WAF]
    |                       |
    | (Cache Hit)           | (Cache Miss / API)
    v                       v
[Static Assets]     [Node.js Standalone Container]
- .output/public/*      - /api/auth/*
- images, fonts, css    - /api/stripe/*
- Cache-Control:        - /api/device/*
  public, max-age=1y    - Dynamic SSR HTML
```

### Cloudflare Caching Rules
1. **Static Assets:** `/assets/*`, `/fonts/*`, `/favicon.ico` -> `Cache Everything`, Edge Cache TTL: 1 month.
2. **API Routes:** `/api/*` -> `Bypass Cache`, Disable Performance modifications (Rocket Loader disabled for API).
3. **App Dashboard:** `/dashboard*`, `/admin*` -> `Bypass Cache`, Security Level: High.

---

## 6. Staging vs Production Environment Separation

To ensure testing safety during private beta:
1. **Isolated Databases:**
   - Staging: Database name `vesper_staging` on MongoDB Atlas.
   - Production: Database name `vesper_production` on MongoDB Atlas.
2. **Isolated Stripe Accounts & Keys:**
   - Staging: `sk_test_...` and `whsec_...` test webhooks.
   - Production: `sk_live_...` with restricted API key permissions.
3. **Isolated Mailer Transport:**
   - Staging: Development log transport or dedicated test inbox (`staging@vesper.ai`).
   - Production: Verified domain Resend/Brevo SMTP with DKIM, SPF, and DMARC enforcement.
