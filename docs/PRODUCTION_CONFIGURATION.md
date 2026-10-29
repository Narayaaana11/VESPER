# VESPER Production Configuration & Deployment Specification

> **Document:** `docs/PRODUCTION_CONFIGURATION.md`  
> **Classification:** Systems Engineering & DevOps Reference  
> **Status:** Production Standard  
> **Version:** 2.0 (Mission 4 Release)

---

## 1. Required Production Environment Variables

When running in production mode (`NODE_ENV=production`), all core services require explicit credentials. The system strictly forbids silent mock fallbacks in production.

| Variable Name | Required | Default / Format | Description |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | **Yes** | `production` | Triggers strict fail-fast production guards |
| `MONGODB_URI` | **Yes** | `mongodb+srv://...` | MongoDB Atlas production connection string |
| `MONGODB_DB_NAME` | No | `vesper` | Database name in MongoDB cluster |
| `STRIPE_SECRET_KEY` | **Yes** | `sk_live_...` | Stripe merchant production secret key |
| `STRIPE_PUBLISHABLE_KEY` | **Yes** | `pk_live_...` | Stripe client publishable key |
| `STRIPE_WEBHOOK_SECRET` | **Yes** | `whsec_...` | Stripe webhook signing secret |
| `STRIPE_PRO_PRICE_ID` | No | `price_...` | Stripe recurring price ID for Pro ($19/mo) |
| `STRIPE_ENTERPRISE_PRICE_ID` | No | `price_...` | Stripe recurring price ID for Enterprise ($79/mo) |
| `SMTP_HOST` | **Yes** | e.g. `smtp.resend.com` | Production SMTP mail server hostname |
| `SMTP_PORT` | No | `587` (or `465`) | Production SMTP server port |
| `SMTP_USER` | **Yes** | e.g. `resend` | Production SMTP authentication username |
| `SMTP_PASS` | **Yes** | `re_...` | Production SMTP authentication password / API key |
| `SMTP_FROM` | No | `VESPER Systems <contact@vesper.ai>` | Production sender identity |
| `ADMIN_EMAIL` | No | `narayana@vesper.com` | Superadministrator root account email |
| `ADMIN_PASSWORD` | No | Secure random string | Initial root administrator password |

---

## 2. Fail-Fast Production Guards

To prevent accidental deployments running with in-memory databases or simulated payment cards:

1. **Database Guard (`launchpad/src/server/mongodb.ts`):**
   ```typescript
   if (!uri && process.env.NODE_ENV === "production") {
     throw new Error("FATAL: MONGODB_URI is required when running in production mode. Refusing silent in-memory fallback.");
   }
   ```

2. **Stripe Billing Guard (`launchpad/src/server/stripe-service.ts`):**
   ```typescript
   if (!this.stripeClient && process.env.NODE_ENV === "production") {
     throw new Error("FATAL: STRIPE_SECRET_KEY is required in production environment. Live card checkout cannot proceed.");
   }
   ```

3. **Transactional Mail Guard (`launchpad/src/server/mailer.ts`):**
   ```typescript
   if (!transporter && process.env.NODE_ENV === "production") {
     throw new Error("FATAL: SMTP or Resend credentials not configured in production environment. Email delivery failed.");
   }
   ```

All three guards were validated in Scenario 13 of the automated acceptance test suite.

---

## 3. Database Indexes (MongoDB Atlas)

Ensure the following compound and unique indexes are applied to the MongoDB Atlas cluster:

```javascript
// Collection: users
db.users.createIndex({ id: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ licenseKey: 1 }, { unique: true });
db.users.createIndex({ stripeCustomerId: 1 }, { sparse: true });
db.users.createIndex({ stripeSubscriptionId: 1 }, { sparse: true });
db.users.createIndex({ "boundDevices.machineId": 1 });

// Collection: processed_webhooks
db.processed_webhooks.createIndex({ eventId: 1 }, { unique: true });
db.processed_webhooks.createIndex({ timestamp: -1 });

// Collection: leads
db.leads.createIndex({ id: 1 }, { unique: true });
db.leads.createIndex({ email: 1 });
db.leads.createIndex({ status: 1 });

// Collection: feedback
db.feedback.createIndex({ id: 1 }, { unique: true });
db.feedback.createIndex({ createdAt: -1 });

// Collection: telemetry
db.telemetry.createIndex({ id: 1 }, { unique: true });
db.telemetry.createIndex({ timestamp: -1 });
```

---

## 4. Deployment Procedure

### Step 1: Web Portal & API Build
```bash
cd launchpad
npm install --frozen-lockfile
npm run build
```
Outputs production static bundle to `.output/public` and SSR Nitro worker to `.output/server`.

### Step 2: Verification Pre-Flight
```bash
node tests/run-production-tests.mjs
```
Ensures 13 / 13 production acceptance tests pass before routing traffic.

### Step 3: Container / Server Execution
```bash
NODE_ENV=production node .output/server/index.mjs
```
API gateway and static assets are served on port `8080` (or configured `PORT`).
