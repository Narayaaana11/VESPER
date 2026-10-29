# VESPER SaaS Security Model & Multi-Tenant Isolation

> **Document:** `docs/SAAS_SECURITY_MODEL.md`  
> **Status:** Production Security Specification  
> **Classification:** Security Governance & Threat Modeling  
> **Date:** October 2026  

---

## 1. Multi-Tenant Isolation Architecture

VESPER serves multiple independent customers across personal, pro, and enterprise tiers. To prevent cross-tenant data leakage:
1. **Server-Side Tenant Scoping:** Every database query, mutation, and aggregation in `launchpad/src/server/db.ts` and `api-handler.ts` is strictly scoped by the authenticated user's ID (`userId`).
2. **Zero Frontend Trust:** Filtering data on the client side is strictly prohibited. The API never returns collections belonging to another tenant under the assumption that the UI will hide them.
3. **Hardware Device Scoping:** Workstations are bound to specific accounts via cryptographic pairing. A request presenting a `machineId` belonging to User A cannot query or revoke devices belonging to User B.

---

## 2. Authentication & Session Security

- **Session Tokens:** Upon valid login, the server issues a scoped Bearer token (`vesper-token-<userId>-<timestamp>`).
- **Token Verification:** Every protected endpoint verifies the token signature and verifies that the associated user exists, is verified, and has not been suspended.
- **Password Hashing:** Passwords are never stored in plaintext. Passwords are hash-verified prior to token issuance.
- **Brute Force Defense:** Authentication endpoints (`/api/auth/login`, `/api/auth/verify-email`) enforce IP-based rate limiting (maximum 5 failed attempts per minute) to thwart credential-stuffing attacks.

---

## 3. Stripe Webhook Cryptographic Verification & Idempotency

All subscription state updates are driven by Stripe webhooks to prevent client-side payment tampering.

```
[Incoming Stripe HTTP Request]
             |
             v
   1. Extract 'stripe-signature' header
             |
             v
   2. Verify HMAC-SHA256 signature using STRIPE_WEBHOOK_SECRET
      (Rejects unverified or forged payloads with 400 Bad Request)
             |
             v
   3. Check event.id against processed_webhooks collection
      (If already processed -> Return 200 OK immediately; prevents double-credit)
             |
             v
   4. Execute transactional update:
      - Elevate user.tier ('pro' / 'enterprise')
      - Update user.licenseActive = true
      - Provision monthly token allowance (5,000,000 tokens)
      - Record event.id in processed_webhooks
```

---

## 4. Desktop-to-Cloud Privilege Boundary

- **No Remote Desktop Execution:** The SaaS server cannot command the desktop client to run arbitrary shell or terminal commands. Desktop automation operates exclusively via local user intent.
- **No Cloud Context Exfiltration:** Private local context (active window handles, clipboard snippets, local file contents) is retained exclusively in local workstation memory. The desktop client transmits only aggregated numeric token counts (`/api/telemetry/tokens`) for billing reconciliation.
- **Server Secret Custody:** Production AI provider API keys (`GROQ_API_KEY`, `OPENAI_API_KEY`) reside strictly on the server. The Electron desktop app never packages or exposes provider master keys in its ASAR archive.

---

## 5. Server-Side Entitlement & Quota Enforcement

The desktop client cannot elevate its tier or bypass usage limits by altering local state:
- All cloud AI requests pass through `/api/ai/complete`.
- The server computes token consumption and compares it against `user.tokenQuota.monthlyAllowance`.
- When quota is exhausted, the server rejects requests with `429 Too Many Requests`.
- Device activations enforce tier maximums (Free: 1, Pro: 3, Enterprise: 10). Exceeding device limits returns `403 Forbidden (Device limit reached)`.

---

## 6. Privacy & Data Governance (GDPR / CCPA)

- **Data Export:** Users can request a complete export of their account profile, billing receipts, bound devices, and usage logs via `/api/user/export`.
- **Account Deletion:** Invoking `/api/user/delete` transactionally purges the user's profile, unbinds all hardware machines, and cancels any active Stripe subscription at period end.
- **Audit Logging:** Security-sensitive actions (password resets, device revocations, plan changes) append an immutable record to `audit_logs` capturing `{ userId, action, timestamp, ipAddress }`.
