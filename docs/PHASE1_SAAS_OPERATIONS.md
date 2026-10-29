# VESPER Phase 1 SaaS Operations, Unit Economics & Plan Management

**Document Version:** 1.0.0-phase1-rc2  
**Target Release:** Commercial Phase 1 Release  
**Status:** Approved for Release Operations (`FOUNDER_DECISION_REQUIRED` on final pricing sign-off)  
**Author:** VESPER Revenue Operations & Systems Architecture  

---

## 1. Authoritative Plans & Entitlements

The authoritative single source of truth for all subscriptions, quotas, and limits is located in [`launchpad/src/server/plans.ts`](file:///c:/Users/gowri/Videos/QEVRA/launchpad/src/server/plans.ts). All portal pricing cards, desktop settings, Stripe product catalogs, and server entitlement checks derive strictly from this module.

> [!IMPORTANT]
> The pricing tiers and included cloud voice hours below are implemented in code and ready for deployment, but represent proposed commercial models marked **`FOUNDER_DECISION_REQUIRED`** pending formal business sign-off by the founder.

| Plan Dimension | Free Tier | Pro Tier | Enterprise Tier |
| :--- | :--- | :--- | :--- |
| **Status** | Proposed (`FOUNDER_DECISION_REQUIRED`) | Proposed (`FOUNDER_DECISION_REQUIRED`) | Proposed (`FOUNDER_DECISION_REQUIRED`) |
| **Monthly Price** | **$0 / month** | **$29 / month** | **$199 / month** |
| **Annual Price** | $0 / year | $290 / year (2 mos free) | $1,990 / year |
| **Max Active Workstations** | **1 Device** | **3 Devices** | **999 Devices (Unlimited)** |
| **Included Cloud STT** | 0 Hours (BYO Key) | **20 Hours / month** | **100 Hours / month** |
| **Included Cloud Tokens** | 500,000 BYO Tokens | **5,000,000 Tokens / month** | **25,000,000 Tokens / month** |
| **STT Engine** | Groq Cloud (User Key) | Groq `whisper-large-v3-turbo` | Groq `whisper-large-v3-turbo` |
| **Polishing Engine** | Groq Llama / Local Rules | Groq `llama-3.3-70b-versatile` | Groq `llama-3.3-70b-versatile` |
| **Selection Transformer** | Basic (Rule formatting) | Full Context Rewriter | Full Custom Transformation Prompts |
| **Git & Terminal Actions** | Read-Only Inspection | Full Staged Commit & Diff | Team Workflows & Custom Guardrails |
| **Support SLA** | Community / Discord | Standard Email (24h) | Dedicated Founder Slack / Zoom (4h) |

---

## 2. Unit Economics & Gross Margin Model

### 2.1 Direct Infrastructure & Cloud AI Costs (Verified Provider Pricing)
The following provider rates are verified against Groq Cloud and Stripe published pricing (October 2026):
1. **Speech-to-Text (STT) — Verified Rate:**
   - Groq `whisper-large-v3-turbo`: **$0.040 per audio hour** ($0.00067 per minute).
   - Pro Tier Max Allocation (20 hours): $0.040 * 20 = **$0.80 / month**.
   - Enterprise Tier Max Allocation (100 hours): $0.040 * 100 = **$4.00 / month**.
2. **Text Polishing & Context Reasoning (LLM) — Verified Rate:**
   - Groq `llama-3.3-70b-versatile`: **$0.59 per 1M input tokens**, **$0.79 per 1M output tokens** (blended average ~$0.69 / 1M tokens).
   - Pro Tier Max Allocation (5,000,000 tokens): 5 * $0.69 = **$3.45 / month**.
   - Enterprise Tier Max Allocation (25,000,000 tokens): 25 * $0.69 = **$17.25 / month**.
3. **Payment Processing (Stripe Standard) — Verified Rate:**
   - 2.9% + $0.30 per successful credit card charge.
   - Pro ($29): (0.029 * 29) + 0.30 = **$1.14 / transaction**.
   - Enterprise ($199): (0.029 * 199) + 0.30 = **$6.07 / transaction**.

### 2.2 Gross Margin Analysis per Customer (Distinguishing Max Quota vs. Expected Usage)

#### Pro Tier ($29.00 / month)
```
Scenario A: 100% Maximum Quota Consumption (Worst-Case Stress Test)
Gross Monthly Revenue:                $29.00
- Stripe Processing Fee:              -$1.14
- Cloud STT Cost (100% cap, 20 hrs):  -$0.80
- Cloud LLM Cost (100% cap, 5.0M):    -$3.45
- Hosting / DB allocation (MongoDB):  -$0.35
--------------------------------------------
Net Contribution Margin:              $23.26
Worst-Case Gross Profit Margin:       80.2%

Scenario B: P50 Average User Usage (Realistic Expected Usage: 6 hrs STT, 1.5M tokens)
Gross Monthly Revenue:                $29.00
- Stripe Processing Fee:              -$1.14
- Cloud STT Cost (P50, 6 hrs):        -$0.24
- Cloud LLM Cost (P50, 1.5M):         -$1.04
- Hosting / DB allocation:            -$0.35
--------------------------------------------
Net Contribution Margin:              $26.23
Expected P50 Gross Profit Margin:     90.4%
```

#### Enterprise Tier ($199.00 / month)
```
Scenario A: 100% Maximum Quota Consumption
Gross Monthly Revenue:                $199.00
- Stripe Processing Fee:              -$6.07
- Cloud STT Cost (100% cap, 100 hrs): -$4.00
- Cloud LLM Cost (100% cap, 25M):     -$17.25
- Hosting / DB allocation:            -$1.50
--------------------------------------------
Net Contribution Margin:              $170.18
Worst-Case Gross Profit Margin:       85.5%

Scenario B: P50 Average Team Usage (30 hrs STT, 8M tokens)
Gross Monthly Revenue:                $199.00
- Stripe Processing Fee:              -$6.07
- Cloud STT Cost (P50, 30 hrs):       -$1.20
- Cloud LLM Cost (P50, 8M):           -$5.52
- Hosting / DB allocation:            -$1.50
--------------------------------------------
Net Contribution Margin:              $184.71
Expected P50 Gross Profit Margin:     92.8%
```

### 2.3 Founder Breakeven Analysis
- Fixed SaaS Overhead: MongoDB Atlas ($25/mo) + Cloudflare/Hosting ($20/mo) + Domains & Infrastructure ($15/mo) = **~$60.00 / month**.
- **Breakeven Threshold:** **3 active Pro subscribers** or **1 Enterprise subscriber** covers 100% of fixed recurring SaaS operating overhead.

---

## 3. Quota Management & Metering Lifecycle

### 3.1 Monthly Billing Cycle Resets
- Every customer account tracks `usage.cloudSTTMinutes` and `usage.cloudTokensUsed`.
- When Stripe emits `invoice.payment_succeeded`, the webhook handler invokes `db.resetUsageAllowances(customerId)`, resetting both counters to zero and updating `billingPeriodStart` and `billingPeriodEnd`.

### 3.2 Threshold Notifications & Overdraft Policies
- **80% Utilization:** Web dashboard and desktop HUD show an informational banner: *"You have used 80% of your monthly cloud allowance."*
- **95% Utilization:** Warning notification prompting user to upgrade or add overage protection.
- **100% Hard Limit Reached:**
  - Cloud STT requests are rejected with a clear message: *"Monthly cloud allowance reached. You can upgrade to Enterprise or input a personal Groq API key in Settings to continue without interruption."*
  - The client provides seamless fallback to user BYO Groq keys.

### 3.3 Dunning & Payment Failure Grace Period
1. When Stripe emits `invoice.payment_failed`, the account status transitions to `past_due`.
2. A **7-day grace period** begins immediately; cloud AI services remain active to prevent abrupt workflow disruption.
3. The desktop client displays a yellow status indicator: *"Payment update required. Please visit your billing portal to update your payment method."*
4. If payment is not resolved within 7 days, Stripe emits `customer.subscription.deleted`, demoting the account to Free and revoking excess paired devices.

---

## 4. Workstation Device Fleet Management

### 4.1 Device Capacity Enforcement
- Pro Tier permits up to 3 paired workstations; Enterprise permits up to 999 workstations.
- If a user attempts to generate a pairing code while at capacity, the API returns:
  ```json
  { "error": "Maximum workstation limit reached for this plan (3/3). Please revoke an unused device in Dashboard before pairing a new workstation." }
  ```

### 4.2 Downgrade De-authorization Logic
- If a Pro user downgrades to Free, the account capacity drops from 3 to 1.
- The server automatically keeps the most recently active device and marks older devices as `status: 'revoked'`.
- De-authorized workstations receive an HTTP 403 on their next heartbeat and return to unauthenticated mode.
