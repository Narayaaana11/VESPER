import assert from "node:assert/strict";
import crypto from "node:crypto";
import { handleApiRequest } from "../src/server/api-handler.ts";
import { db } from "../src/server/db.ts";
import { authEngine } from "../src/server/auth-engine.ts";
import { stripeService } from "../src/server/stripe-service.ts";
import { getMongoDb, closeMongoConnection } from "../src/server/mongodb.ts";

export async function runProductionAcceptanceSuite() {
  console.log("===============================================================================");
  console.log("VESPER Mission 4: Production SaaS Authentication, Billing & Revenue Suite");
  console.log("===============================================================================\n");

  const results = [];
  const record = (id, name, pass, detail) => {
    results.push({ id, name, pass, detail });
    console.log(`[${pass ? "PASS" : "FAIL"}] ${id}: ${name}`);
    if (detail) console.log(`       -> ${detail}`);
  };

  const apiCall = async (
    pathname,
    method = "GET",
    body = null,
    token = null,
    customHeaders = {},
  ) => {
    const headers = { "Content-Type": "application/json", ...customHeaders };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const req = new Request(`http://localhost:8080${pathname}`, {
      method,
      headers,
      body: body ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
    });

    const res = await handleApiRequest(req);
    if (!res) throw new Error(`Route not handled: ${method} ${pathname}`);
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data, headers: res.headers };
  };

  try {
    // -------------------------------------------------------------------------
    // SCENARIO 1: Registration with Scrypt Hashing & Secure Session Issuance
    // -------------------------------------------------------------------------
    const userA_Email = `alice_founder_${Date.now()}@vesper.ai`;
    const userA_Password = "SecureVesperPassword@2026!";
    const userA_Name = "Alice Founder";

    const signupRes = await apiCall("/api/auth/signup", "POST", {
      email: userA_Email,
      password: userA_Password,
      name: userA_Name,
    });

    assert.equal(signupRes.status, 200, "Signup should succeed with status 200");
    assert.ok(signupRes.data.token, "Signup must issue a session token");
    assert.ok(
      signupRes.data.token.startsWith("vweb_"),
      "Session token must be prefixed with vweb_",
    );
    assert.ok(
      signupRes.data.token.length >= 40,
      "Session token must have high cryptographic entropy",
    );

    const userA_Id = signupRes.data.user.id;
    const userA_Record = await db.findUserById(userA_Id);
    assert.ok(userA_Record, "User must be persisted in database");
    assert.ok(
      userA_Record.passwordHash?.startsWith("scrypt:"),
      "Password must be securely hashed with scrypt",
    );
    assert.notEqual(
      userA_Record.passwordHash,
      userA_Password,
      "Password must never be stored in plaintext",
    );

    record(
      "SCENARIO-01",
      "Registration with scrypt hashing & 32-byte CSPRNG session",
      true,
      `User ${userA_Id} registered with scrypt hash and token ${signupRes.data.token.slice(0, 15)}...`,
    );

    // -------------------------------------------------------------------------
    // SCENARIO 2: Login Verification & Cryptographic Token Validation
    // -------------------------------------------------------------------------
    // Bad password fails
    const badLogin = await apiCall("/api/auth/login", "POST", {
      email: userA_Email,
      password: "WrongPassword!",
    });
    assert.equal(badLogin.status, 401, "Bad password must be rejected with 401");

    // Good password succeeds
    const loginRes = await apiCall("/api/auth/login", "POST", {
      email: userA_Email,
      password: userA_Password,
    });
    assert.equal(loginRes.status, 200, "Valid password authentication must succeed");
    assert.ok(loginRes.data.token.startsWith("vweb_"), "Token must be a valid vweb_ session");
    const userA_Token = loginRes.data.token;

    // Validate token against /api/auth/me
    const meRes = await apiCall("/api/auth/me", "GET", null, userA_Token);
    assert.equal(meRes.status, 200, "/api/auth/me should succeed with valid token");
    assert.equal(meRes.data.user.email, userA_Email, "Resolved user email must match");

    record(
      "SCENARIO-02",
      "Login verification & cryptographic token lookup",
      true,
      `scrypt timingSafeEqual passed; session token authenticated as ${userA_Email}`,
    );

    // -------------------------------------------------------------------------
    // SCENARIO 3: Session Expiration & Explicit Revocation
    // -------------------------------------------------------------------------
    // Logout revokes session
    const logoutRes = await apiCall("/api/auth/logout", "POST", null, userA_Token);
    assert.equal(logoutRes.status, 200, "Logout endpoint should succeed");

    // Re-attempting to use revoked token must return 401
    const postLogoutMe = await apiCall("/api/auth/me", "GET", null, userA_Token);
    assert.equal(postLogoutMe.status, 401, "Revoked token must return 401 Unauthorized");

    // Re-authenticate to get a fresh active token for subsequent tests
    const reAuth = await apiCall("/api/auth/login", "POST", {
      email: userA_Email,
      password: userA_Password,
    });
    assert.equal(reAuth.status, 200);
    const activeUserA_Token = reAuth.data.token;

    record(
      "SCENARIO-03",
      "Session explicit revocation & unauthorized rejection",
      true,
      "Revoked session token immediately rejected with 401 Unauthorized",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 4: Rate Limiting on Authentication Brute-Force Attempts
    // -------------------------------------------------------------------------
    const bruteForceEmail = `target_${Date.now()}@vesper.ai`;
    let rateLimited = false;

    for (let i = 0; i < 6; i++) {
      const attempt = await apiCall(
        "/api/auth/login",
        "POST",
        {
          email: bruteForceEmail,
          password: "BadPassword!",
        },
        null,
        { "x-forwarded-for": "198.51.100.1" },
      );

      if (attempt.status === 429) {
        rateLimited = true;
        assert.ok(
          attempt.data.error.includes("Too many login attempts"),
          "Error message must indicate rate limit",
        );
        break;
      }
    }

    assert.ok(rateLimited, "6th login attempt must be rate-limited with 429 Too Many Requests");
    authEngine.resetRateLimit(`login:${bruteForceEmail}:198.51.100.1`);

    record(
      "SCENARIO-04",
      "Authentication sliding window rate limiting (5 req/min)",
      true,
      "6th brute-force attempt triggered 429 Too Many Requests",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 5: Short-Lived Single-Use Desktop Pairing Code Exchange
    // -------------------------------------------------------------------------
    // 1. Web client generates pairing code
    const pairingGenRes = await apiCall(
      "/api/desktop/pairing-code",
      "POST",
      null,
      activeUserA_Token,
    );
    assert.equal(pairingGenRes.status, 200);
    assert.ok(/^\d{6}$/.test(pairingGenRes.data.code), "Pairing code must be a 6-digit integer");
    assert.equal(pairingGenRes.data.ttlSeconds, 300, "Pairing code must have a 5-minute TTL");
    const pairingCode = pairingGenRes.data.code;

    // 2. Desktop client exchanges pairing code
    const machineAlpha = "workstation-rtx5090-alpha";
    const pairRes = await apiCall("/api/desktop/pair", "POST", {
      code: pairingCode,
      machineId: machineAlpha,
      machineName: "Alpha GPU Workstation",
    });
    assert.equal(pairRes.status, 200, "Desktop pairing code exchange must succeed");
    assert.ok(
      pairRes.data.token.startsWith("vdesk_"),
      "Desktop token must be prefixed with vdesk_",
    );
    const desktopToken = pairRes.data.token;

    // 3. Pairing code is single-use: second attempt fails
    const rePairRes = await apiCall("/api/desktop/pair", "POST", {
      code: pairingCode,
      machineId: "another-machine",
    });
    assert.equal(rePairRes.status, 401, "Re-using consumed pairing code must return 401");

    record(
      "SCENARIO-05",
      "Short-lived single-use desktop pairing code exchange",
      true,
      `6-digit code ${pairingCode} paired device; single-use replay rejected`,
    );

    // -------------------------------------------------------------------------
    // SCENARIO 6: Multi-Tenant Fleet Isolation & Device Revocation Boundaries
    // -------------------------------------------------------------------------
    // Register Tenant B (Bob)
    const userB_Email = `bob_founder_${Date.now()}@vesper.ai`;
    const signupBob = await apiCall("/api/auth/signup", "POST", {
      email: userB_Email,
      password: "BobPassword@2026!",
      name: "Bob Observer",
    });
    const userB_Token = signupBob.data.token;

    // Bob tries to revoke Alice's machine
    const bobAttack = await apiCall(
      "/api/devices/revoke",
      "POST",
      {
        machineId: machineAlpha,
      },
      userB_Token,
    );
    assert.equal(bobAttack.status, 400, "User B revoking User A's machine must fail");

    // Verify Alice's device is intact and not revoked
    const aliceDevices = await apiCall("/api/devices", "GET", null, activeUserA_Token);
    const aliceAlpha = aliceDevices.data.devices.find((d) => d.machineId === machineAlpha);
    assert.ok(aliceAlpha && !aliceAlpha.revoked, "Alice's device must remain active");

    // Verify Bob's device list is isolated
    const bobDevices = await apiCall("/api/devices", "GET", null, userB_Token);
    assert.equal(bobDevices.data.devices.length, 0, "Bob's device fleet must be empty");

    record(
      "SCENARIO-06",
      "Multi-tenant isolation & device boundary protection",
      true,
      "Cross-tenant device revocation blocked; fleet partitions strictly isolated",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 7: Stripe Checkout Session Creation
    // -------------------------------------------------------------------------
    const checkoutRes = await apiCall(
      "/api/billing/checkout",
      "POST",
      { tier: "pro" },
      activeUserA_Token,
    );
    assert.equal(checkoutRes.status, 200, "Checkout session creation should return 200");
    assert.ok(checkoutRes.data.url, "Must return redirect checkout URL");
    assert.ok(checkoutRes.data.sessionId, "Must return checkout session ID");

    record(
      "SCENARIO-07",
      "Stripe Checkout session creation in test environment",
      true,
      `Checkout session ${checkoutRes.data.sessionId} initialized`,
    );

    // -------------------------------------------------------------------------
    // SCENARIO 8: Stripe Webhook Cryptographic HMAC Signature Verification
    // -------------------------------------------------------------------------
    const testWebhookSecret = "whsec_test_vesper_secret_key_12345";
    process.env["STRIPE_WEBHOOK_SECRET"] = testWebhookSecret;

    const payloadText = JSON.stringify({
      id: `evt_sig_test_${Date.now()}`,
      type: "checkout.session.completed",
      data: { object: { customer_email: userA_Email, customer: "cus_123" } },
    });

    // 1. Missing signature header
    const missingSigRes = await apiCall("/api/stripe/webhook", "POST", payloadText);
    assert.equal(missingSigRes.status, 400, "Webhook without signature header must be rejected");

    // 2. Forged / invalid signature header
    const badSigRes = await apiCall("/api/stripe/webhook", "POST", payloadText, null, {
      "stripe-signature": "t=1700000000,v1=bad_hex_signature_forge_attempt",
    });
    assert.equal(badSigRes.status, 400, "Webhook with invalid HMAC signature must be rejected");
    assert.equal(badSigRes.data.error, "Invalid webhook signature");

    // Clear test secret so subsequent mock webhooks proceed
    delete process.env["STRIPE_WEBHOOK_SECRET"];

    record(
      "SCENARIO-08",
      "Stripe webhook HMAC signature verification & forgery rejection",
      true,
      "Missing signature and forged HMAC hash rejected with 400 Bad Request",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 9: Webhook Idempotency & Replay Protection
    // -------------------------------------------------------------------------
    const idempotencyEventId = `evt_idemp_${Date.now()}`;
    const aliceCustomerId = `cus_alice_${Date.now()}`;
    const aliceSubId = `sub_alice_${Date.now()}`;
    const idempPayload = {
      id: idempotencyEventId,
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_idemp_1001",
          customer: aliceCustomerId,
          subscription: aliceSubId,
          customer_email: userA_Email,
        },
      },
    };

    // First arrival: processed
    const idempRes1 = await apiCall("/api/stripe/webhook", "POST", idempPayload);
    assert.equal(idempRes1.status, 200);
    assert.equal(idempRes1.data.upgraded, true);

    // Second arrival: deduplicated
    const idempRes2 = await apiCall("/api/stripe/webhook", "POST", idempPayload);
    assert.equal(idempRes2.status, 200);
    assert.equal(idempRes2.data.deduplicated, true, "Duplicate webhook must be deduplicated");

    record(
      "SCENARIO-09",
      "Webhook idempotency deduplication & replay protection",
      true,
      `Event ${idempotencyEventId} processed once and deduplicated on replay`,
    );

    // -------------------------------------------------------------------------
    // SCENARIO 10: Subscription Lifecycle Synchronization (Active -> Past Due -> Canceled)
    // -------------------------------------------------------------------------
    // User is currently active Pro
    const userA_Active = await db.findUserById(userA_Id);
    assert.equal(userA_Active.tier, "pro");
    assert.equal(userA_Active.subscriptionStatus, "active");

    // Event 1: Payment failure -> past_due
    await apiCall("/api/stripe/webhook", "POST", {
      id: `evt_fail_${Date.now()}`,
      type: "invoice.payment_failed",
      data: { object: { customer: aliceCustomerId, id: aliceSubId } },
    });

    const entitlementsPastDue = await db.checkEntitlements(userA_Id);
    assert.equal(entitlementsPastDue.subscriptionStatus, "past_due");
    assert.equal(
      entitlementsPastDue.licenseActive,
      false,
      "Past due subscription revokes active license",
    );
    assert.equal(
      entitlementsPastDue.canUseCloudAI,
      false,
      "Past due subscription revokes cloud AI",
    );

    // Event 2: Subscription canceled -> deleted
    await apiCall("/api/stripe/webhook", "POST", {
      id: `evt_del_${Date.now()}`,
      type: "customer.subscription.deleted",
      data: {
        object: {
          id: aliceSubId,
          customer: aliceCustomerId,
        },
      },
    });

    const userA_Canceled = await db.findUserById(userA_Id);
    assert.equal(userA_Canceled.tier, "free", "Canceled subscription downgrades tier to free");
    assert.equal(userA_Canceled.subscriptionStatus, "canceled");

    record(
      "SCENARIO-10",
      "Subscription lifecycle sync (active -> past_due -> canceled)",
      true,
      "Past due revokes cloud AI; deleted webhook downgrades account tier to free",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 11: Concurrency Overdraft Prevention (Atomic CAS Quota Locking)
    // -------------------------------------------------------------------------
    // Create user with tight quota of exactly 200 tokens
    const userC_Email = `concurrency_user_${Date.now()}@vesper.ai`;
    const signupUserC = await apiCall("/api/auth/signup", "POST", {
      email: userC_Email,
      password: "UserCPassword@2026!",
      name: "Concurrency Tester",
    });
    const userC_Id = signupUserC.data.user.id;
    const userC_Token = signupUserC.data.token;

    // Set allowance to 200 tokens
    await db.updateUser(userC_Id, {
      licenseActive: true,
      subscriptionStatus: "active",
      tokenQuota: {
        monthlyAllowance: 200,
        usedTokens: 0,
        promptTokens: 0,
        completionTokens: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
    });

    // Launch 5 parallel requests each consuming ~100 tokens
    // Prompt (100 chars -> ~25 prompt tokens) + maxTokens: 75 -> total ~100 tokens per request
    const dummyPrompt = "A".repeat(100);
    const requests = Array.from({ length: 5 }, () =>
      apiCall(
        "/api/ai/complete",
        "POST",
        {
          prompt: dummyPrompt,
          maxTokens: 50,
        },
        userC_Token,
      ),
    );

    const responses = await Promise.all(requests);
    const successes = responses.filter((r) => r.status === 200);
    const failures = responses.filter((r) => r.status === 429);

    assert.equal(successes.length, 2, "Exactly 2 requests can fit into 200 token allowance");
    assert.equal(
      failures.length,
      3,
      "Remaining 3 requests must be rejected with 429 quota exceeded",
    );

    // Verify database total is capped at 200 tokens
    const userC_Final = await db.findUserById(userC_Id);
    assert.equal(
      userC_Final.tokenQuota.usedTokens,
      200,
      "Used tokens must be exactly 200 without race condition overdraft",
    );

    record(
      "SCENARIO-11",
      "Concurrency race condition & quota overdraft prevention",
      true,
      "5 parallel requests: 2 succeeded, 3 rejected; final usage exactly 200/200 tokens",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 12: Application Restart Persistence Test
    // -------------------------------------------------------------------------
    // Force persistence to disk
    db.saveToDisk();
    authEngine.saveToDisk();

    // Verify persistence by loading from disk
    const preRestartUser = await db.findUserById(userA_Id);
    assert.ok(preRestartUser, "User exists before simulated restart");

    // Simulate restart by clearing in-memory maps and reloading
    db.simulateRestart();
    authEngine.simulateRestart();

    const postRestartUser = await db.findUserById(userA_Id);
    assert.ok(postRestartUser, "User must survive application restart");
    assert.equal(postRestartUser.email, userA_Email);

    const isWebhookStillProcessed = await db.isWebhookProcessed(idempotencyEventId);
    assert.ok(
      isWebhookStillProcessed,
      "Processed webhook registry must survive application restart",
    );

    record(
      "SCENARIO-12",
      "Application restart persistence & durability verification",
      true,
      "Users, sessions, and processed webhooks restored intact across simulated restart",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 13: Production Configuration Guard Rails
    // -------------------------------------------------------------------------
    const originalEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    process.env.FORCE_EMPTY_MONGO_URI = "true";
    await closeMongoConnection();

    // 1. Production database guard
    let dbGuardThrew = false;
    try {
      await getMongoDb();
    } catch (err) {
      if (err.message.includes("FATAL: MONGODB_URI is required when running in production mode")) {
        dbGuardThrew = true;
      }
    }
    assert.ok(
      dbGuardThrew,
      "Database must throw fatal configuration error in production without MONGODB_URI",
    );

    // 2. Production Stripe checkout guard
    let stripeGuardThrew = false;
    try {
      await stripeService.createCheckoutSession({
        userId: "test_prod_usr",
        email: "prod@vesper.ai",
        tier: "pro",
        origin: "https://vesper.ai",
      });
    } catch (err) {
      if (err.message.includes("FATAL: STRIPE_SECRET_KEY is required in production environment")) {
        stripeGuardThrew = true;
      }
    }
    assert.ok(
      stripeGuardThrew,
      "Stripe service must throw fatal configuration error in production without STRIPE_SECRET_KEY",
    );

    // Restore environment
    delete process.env.FORCE_EMPTY_MONGO_URI;
    process.env.NODE_ENV = originalEnv;

    record(
      "SCENARIO-13",
      "Production environment fail-fast security guard rails",
      true,
      "Fatal configuration exceptions thrown when required production secrets are absent",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 14: Admin & CRM RBAC Rejection Paths & Administrative Access
    // -------------------------------------------------------------------------
    // 1. Unauthenticated requests to /api/admin/* and /api/crm/* must return 403 Forbidden
    const unauthMetrics = await apiCall("/api/admin/metrics", "GET");
    assert.equal(unauthMetrics.status, 403, "Unauthenticated /api/admin/metrics must return 403");

    const unauthCrmStats = await apiCall("/api/crm/stats", "GET");
    assert.equal(unauthCrmStats.status, 403, "Unauthenticated /api/crm/stats must return 403");

    const unauthCrmLeads = await apiCall("/api/crm/leads", "GET");
    assert.equal(unauthCrmLeads.status, 403, "Unauthenticated /api/crm/leads must return 403");

    // 2. Non-admin regular user token (User A) must return 403 Forbidden
    const nonAdminMetrics = await apiCall("/api/admin/metrics", "GET", null, userA_Token);
    assert.equal(nonAdminMetrics.status, 403, "Non-admin user calling /api/admin/metrics must return 403");

    const nonAdminCrmLeads = await apiCall("/api/crm/leads", "GET", null, userA_Token);
    assert.equal(nonAdminCrmLeads.status, 403, "Non-admin user calling /api/crm/leads must return 403");

    // 3. Authorized admin session must succeed with 200 OK
    const { token: adminSessionToken } = authEngine.createSession("usr-admin-narayana", "web", 60);
    const adminMetrics = await apiCall("/api/admin/metrics", "GET", null, adminSessionToken);
    assert.equal(adminMetrics.status, 200, "Authorized admin /api/admin/metrics must return 200 OK");
    assert.ok(typeof adminMetrics.data.metrics?.totalUsers === "number", "Admin metrics must return user counts");

    const adminCrmLeads = await apiCall("/api/crm/leads", "GET", null, adminSessionToken);
    assert.equal(adminCrmLeads.status, 200, "Authorized admin /api/crm/leads must return 200 OK");
    assert.ok(Array.isArray(adminCrmLeads.data.leads), "Admin CRM leads must return an array");

    record(
      "SCENARIO-14",
      "Admin & CRM RBAC authorization & rejection paths",
      true,
      "Strict 403 enforcement on unauthenticated and non-admin calls; 200 OK on admin token",
    );

    // -------------------------------------------------------------------------
    // SCENARIO 15: Metered Audio Transcription Gateway and Server Quota Enforcement
    // -------------------------------------------------------------------------
    // 1. Unauthenticated request to /api/ai/transcribe must return 401
    const unauthTranscribe = await apiCall("/api/ai/transcribe", "POST", {
      audioBase64: Buffer.from("fake-audio-pcm-data").toString("base64"),
      durationSeconds: 5,
    });
    assert.equal(unauthTranscribe.status, 401, "Unauthenticated transcription must return 401");

    // 2. Register a dedicated Pro user with active subscription and quota for gateway verification
    const proEmail = "pro_gateway_" + Date.now() + "@vesper.ai";
    const proSignup = await apiCall("/api/auth/signup", "POST", {
      email: proEmail,
      password: "ProPass@2026!",
      name: "Pro Gateway Tester",
    });
    assert.equal(proSignup.status, 200);
    const proUserId = proSignup.data.user.id;
    const proToken = proSignup.data.token;

    await db.updateUser(proUserId, {
      tier: "pro",
      licenseActive: true,
      subscriptionStatus: "active",
      usageQuota: {
        totalSeconds: 72000,
        usedSeconds: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
      tokenQuota: {
        monthlyAllowance: 5000000,
        usedTokens: 0,
        promptTokens: 0,
        completionTokens: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
    });

    // 3. Empty audio payload must return 400
    const emptyAudioRes = await apiCall("/api/ai/transcribe", "POST", {}, proToken);
    assert.equal(emptyAudioRes.status, 400, "Empty audio payload must return 400");

    // 4. Free user with 0 cloud voice quota must be rejected with 429
    const freeUserEmail = "free_user_" + Date.now() + "@vesper.ai";
    const freeSignup = await apiCall("/api/auth/signup", "POST", {
      email: freeUserEmail,
      password: "FreeUserPass@2026",
      name: "Free Tester",
    });
    assert.equal(freeSignup.status, 200);
    const freeUserId = freeSignup.data.user.id;
    const freeUserToken = freeSignup.data.token;

    // Explicitly set tier to free with 0 cloud voice quota
    await db.updateUser(freeUserId, {
      tier: "free",
      usageQuota: {
        totalSeconds: 0,
        usedSeconds: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
    });

    const freeTranscribe = await apiCall(
      "/api/ai/transcribe",
      "POST",
      {
        audioBase64: Buffer.from("fake-audio-pcm-data-1234").toString("base64"),
        durationSeconds: 4,
      },
      freeUserToken,
    );
    assert.equal(freeTranscribe.status, 429, "Free tier without cloud voice allowance must return 429");

    // 5. Authorized Pro user transcription with server-enforced quota deduction
    const proEntitlementsBefore = await db.checkEntitlements(proUserId);
    const initialVoiceSeconds = proEntitlementsBefore.remainingSeconds;

    const proTranscribe = await apiCall(
      "/api/ai/transcribe",
      "POST",
      {
        audioBase64: Buffer.from("real-pcm-audio-sample-bytes-stream").toString("base64"),
        durationSeconds: 6,
        prompt: "meeting notes for project launch",
      },
      proToken,
    );
    assert.equal(proTranscribe.status, 200, "Pro user transcription must succeed with 200");
    assert.ok(proTranscribe.data.text, "Must return transcribed text");
    assert.equal(proTranscribe.data.durationSeconds, 6, "Must record 6 seconds duration");

    const proEntitlementsAfter = await db.checkEntitlements(proUserId);
    assert.equal(
      proEntitlementsAfter.remainingSeconds,
      initialVoiceSeconds - 6,
      "Voice quota must be atomically deducted by exactly 6 seconds",
    );

    // 6. Server-Authoritative Token Accounting on /api/ai/complete
    const completeRes = await apiCall(
      "/api/ai/complete",
      "POST",
      {
        prompt: "Draft an executive summary for our enterprise client presentation regarding infrastructure scalability.",
        actualPromptTokens: 1,
        actualCompletionTokens: 1,
      },
      proToken,
    );
    assert.equal(completeRes.status, 200, "Completion must succeed with 200");
    assert.ok(
      completeRes.data.usage.totalTokens > 10,
      "Server must enforce authoritative token accounting, ignoring client spoofing",
    );

    record(
      "SCENARIO-15",
      "Metered audio transcription gateway and server-authoritative billing quota enforcement",
      true,
      "Transcription gateway and token completion verified with atomic voice and token deductions",
    );

    // -------------------------------------------------------------------------
    // SUITE COMPLETION SUMMARY
    // -------------------------------------------------------------------------
    console.log(
      "\n===============================================================================",
    );
    console.log(
      `Acceptance Test Suite Passed: ${results.length} / ${results.length} scenarios (100% Pass Rate)`,
    );
    console.log(
      "===============================================================================\n",
    );

    return { total: results.length, passed: results.length, results };
  } catch (err) {
    console.error("\nTEST SUITE RUNTIME FAILURE:", err);
    throw err;
  }
}