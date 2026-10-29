# VESPER SaaS Authentication & Session Security Architecture

> **Document:** `docs/SAAS_AUTH_AND_SESSION_SECURITY.md`  
> **Classification:** Security Governance & Architecture Standard  
> **Status:** Production Implemented & Verified  
> **Version:** 2.0 (Mission 4 Release)

---

## 1. Executive Summary

VESPER operates as a hybrid local-first desktop AI assistant paired with a multi-tenant SaaS cloud control plane. The SaaS platform provides identity management, software license issuance, cloud speech/LLM metering, desktop fleet management, and recurring billing.

In previous prototype sessions, authentication relied on predictable string identifiers (`vesper-token-<userId>-<timestamp>`). This document outlines the production-grade cryptographic architecture that completely replaced legacy tokens with Node.js `crypto.scrypt` password hashing, 32-byte CSPRNG session credentials, SHA-256 hashed session persistence, single-use short-lived desktop pairing codes, and sliding-window brute force rate limiting.

---

## 2. Password Hashing & Verification (`scrypt`)

### 2.1 Algorithm & Parameters
User passwords are never stored in plaintext or reversible formats. The authentication engine employs Node.js native `crypto.scrypt` configured with industry-standard cost factors:
- **Salt:** 16 cryptographically secure pseudorandom bytes (`crypto.randomBytes(16)`), hex-encoded (32 hex characters).
- **Key Length:** 64 derived bytes (128 hex characters).
- **Hash Format:** `scrypt:<saltHex>:<hashHex>`

```typescript
public async hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(`scrypt:${salt}:${derivedKey.toString("hex")}`);
    });
  });
}
```

### 2.2 Constant-Time Verification
Candidate passwords presented during login are hashed with the stored salt and compared using `crypto.timingSafeEqual` to eliminate side-channel timing attacks:

```typescript
crypto.scrypt(candidate, salt, 64, (err, derivedKey) => {
  if (err) return resolve(false);
  const candidateBuffer = derivedKey;
  const expectedBuffer = Buffer.from(expectedHashHex, "hex");
  if (candidateBuffer.length !== expectedBuffer.length) return resolve(false);
  resolve(crypto.timingSafeEqual(candidateBuffer, expectedBuffer));
});
```

---

## 3. Cryptographic Session Management

### 3.1 Token Entropy and Prefixing
Session tokens are generated using 32 bytes of cryptographic randomness (`crypto.randomBytes(32)`) serialized as base64url strings (256 bits of entropy):
- **Web Sessions:** Prefixed with `vweb_` (e.g., `vweb_d5KpHHLLgLk7j...`).
- **Desktop Sessions:** Prefixed with `vdesk_` (e.g., `vdesk_9XvL1... `).

### 3.2 Hashed Token Storage at Rest
Raw bearer tokens are returned to the client once upon creation. In persistent storage and cache memory, tokens are indexed exclusively by their SHA-256 hash (`tokenHash = sha256(token)`). Even in the event of an unauthorized database read, attacker agents cannot reconstruct active bearer tokens.

### 3.3 Session Record Structure
```typescript
export interface SessionRecord {
  id: string;          // Unique session ID: sess_<24-hex>
  tokenHash: string;   // SHA-256 hash of bearer token
  userId: string;      // Foreign key to user record
  createdAt: string;   // ISO timestamp
  expiresAt: string;   // Expiration timestamp (30 days web, 90 days desktop)
  revokedAt?: string;  // Explicit revocation timestamp
  userAgent?: string;  // Client User-Agent string
  ipAddress?: string;  // Originating IP address
  clientType: "web" | "desktop";
}
```

### 3.4 Revocation & Invalidation
- **Individual Logout (`POST /api/auth/logout`):** Sets `revokedAt = now()` on the matching session hash. Any subsequent API request using the token fails immediately with `401 Unauthorized`.
- **Global User Revocation (`revokeAllUserSessions`):** Invoked upon password change or account recovery to terminate all active sessions across web and desktop workstations.

---

## 4. Short-Lived Desktop Workstation Pairing

To pair the VESPER Electron desktop app with a user account without entering account passwords on untrusted workstations, VESPER provides an out-of-band pairing protocol:

```
+---------------------+               +-----------------------+               +---------------------+
|   Web Dashboard     |               |   API Gateway / Auth  |               |  Desktop Assistant  |
+---------------------+               +-----------------------+               +---------------------+
           |                                      |                                      |
           | 1. POST /api/desktop/pairing-code    |                                      |
           |------------------------------------->|                                      |
           |    (Bearer vweb_...)                 |                                      |
           |                                      |                                      |
           | 2. Returns 6-digit PIN (e.g. 465377) |                                      |
           |<-------------------------------------|                                      |
           |    TTL = 300 seconds (5 min)         |                                      |
           |                                      |                                      |
           | 3. User types PIN into Desktop UI    |                                      |
           |============================================================================>|
           |                                      |                                      |
           |                                      | 4. POST /api/desktop/pair            |
           |                                      |    { code: "465377", machineId }     |
           |                                      |<-------------------------------------|
           |                                      |                                      |
           |                                      | 5. Atomically consumes code & binds  |
           |                                      |    machine to user's fleet           |
           |                                      |                                      |
           |                                      | 6. Returns long-lived vdesk_ token   |
           |                                      |------------------------------------->|
```

### Pairing Code Properties
1. **Entropy:** 6-digit cryptographically secure integer (`crypto.randomInt(100000, 999999)`).
2. **TTL:** Exactly 300 seconds (5 minutes). Expired codes are automatically purged.
3. **Single-Use:** Once consumed by `consumePairingCode()`, the record is marked consumed and purged. Replay attempts immediately return `401 Unauthorized`.

---

## 5. Brute-Force Rate Limiting

The authentication gateway enforces a sliding-window rate limit on sensitive endpoints (`POST /api/auth/login`):
- **Window:** 60,000 milliseconds (1 minute).
- **Threshold:** Maximum 5 failed attempts per IP and target email key (`login:<email>:<ip>`).
- **Response:** `429 Too Many Requests` with JSON payload `{ error: "Too many login attempts. Please wait a moment before trying again." }`.
- **Reset:** Successful authentication resets the counter for that principal.

---

## 6. Multi-Tenant Device Fleet Isolation

Workstations registered under an account are stored in the user's `boundDevices` array with tier-based limits:
- **Starter (Free):** 1 workstation.
- **Pro:** 3 workstations.
- **Enterprise:** 10 workstations.

### Boundary Enforcement
- Device revocation requests (`POST /api/devices/revoke`) only operate within the authenticated `user.id` context.
- If Tenant B attempts to revoke Tenant A's `machineId`, the server verifies whether the machine belongs to Tenant B. Finding no match, it rejects the operation with `400 Bad Request` without mutating Tenant A's fleet.

---

## 7. Verification Matrix & Acceptance Test Results

All security controls were verified through the 13-scenario production acceptance test suite (`launchpad/tests/saas-production-acceptance.test.mjs`):

| Scenario | Tested Control | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| **SCENARIO-01** | `scrypt` Hashing & CSPRNG Token | Salted hash generated; token starts with `vweb_` | **PASS (100%)** |
| **SCENARIO-02** | Constant-Time Login Check | Valid password passes; wrong password returns 401 | **PASS (100%)** |
| **SCENARIO-03** | Explicit Session Revocation | Revoked token rejected with 401 on protected route | **PASS (100%)** |
| **SCENARIO-04** | Brute-Force Rate Limiting | 6th failed login returns 429 Too Many Requests | **PASS (100%)** |
| **SCENARIO-05** | Pairing Code Single-Use | Code binds machine; second attempt returns 401 | **PASS (100%)** |
| **SCENARIO-06** | Multi-Tenant Fleet Boundary | Tenant B cannot revoke Tenant A's workstation | **PASS (100%)** |
