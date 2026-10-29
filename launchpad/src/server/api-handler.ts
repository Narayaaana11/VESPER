import { db, type Lead, type LeadStatus, type User, type UserTier } from "./db";
import { authEngine } from "./auth-engine";
import { mailer } from "./mailer";
import { stripeService, type SaaSPlanTier } from "./stripe-service";

// In-memory sliding window rate limiter for cloud AI operations
const aiRateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkAiRateLimit(userId: string, maxRequests = 60, windowMs = 60000): boolean {
  const now = Date.now();
  const entry = aiRateLimitMap.get(userId);
  if (!entry || now > entry.resetAt) {
    aiRateLimitMap.set(userId, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count++;
  return true;
}

export async function handleApiRequest(request: Request): Promise<Response | null> {
  const url = new URL(request.url);
  const pathname = url.pathname;

  // Only handle /api/ routes
  if (!pathname.startsWith("/api/")) {
    return null;
  }

  const method = request.method.toUpperCase();

  // JSON helper
  const json = (data: unknown, status = 200) => {
    return new Response(JSON.stringify(data), {
      status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  };

  // CORS preflight
  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    // -------------------------------------------------------------
    // SYSTEM HEALTH & TELEMETRY ENDPOINTS
    // -------------------------------------------------------------

    // GET /api/health
    if (pathname === "/api/health" && method === "GET") {
      const dbStatus = await db.getDatabaseStatus();
      return json({
        status: "ok",
        timestamp: new Date().toISOString(),
        database: dbStatus,
        service: "VESPER Production API",
        version: "1.0.0-release",
        uptimeSeconds: Math.round(process.uptime()),
      });
    }

    // GET /api/app/version or /api/updates
    if ((pathname === "/api/app/version" || pathname === "/api/updates") && method === "GET") {
      const config = await db.getAppVersionConfig();
      return json(config);
    }

    // POST /api/admin/version
    if (pathname === "/api/admin/version" && method === "POST") {
      const body = await parseBody<{
        latestVersion?: string;
        minRequiredVersion?: string;
        mandatory?: boolean;
        downloadUrl?: string;
        directExeUrl?: string;
        webPortalUrl?: string;
        releaseNotes?: string;
      }>();
      const updated = await db.setAppVersionConfig(body);
      return json({ success: true, config: updated });
    }

    // Helper to safely parse JSON body
    const parseBody = async <T = Record<string, unknown>>(): Promise<T> => {
      try {
        const text = await request.text();
        return text ? (JSON.parse(text) as T) : ({} as T);
      } catch {
        return {} as T;
      }
    };

    // Helper: Authenticate request via Bearer token (CSPRNG session tokens or legacy fallback)
    const authenticateUser = async (): Promise<User | null> => {
      const authHeader = request.headers.get("Authorization") || "";
      const match = authHeader.match(/^Bearer\s+(.+)$/i);
      if (!match || !match[1]) return null;
      const token = match[1].trim();

      // Validate via authEngine (CSPRNG session tokens vweb_... or vdesk_...)
      const session = authEngine.validateSession(token);
      if (session) {
        const user = await db.findUserById(session.userId);
        return user || null;
      }

      // Backward compatibility for legacy tokens (e.g. tests using vesper-token-usr-...)
      const legacyMatch = token.match(/^vesper-token-(usr-[^ -]+)/i);
      if (legacyMatch && legacyMatch[1]) {
        const user = await db.findUserById(legacyMatch[1]);
        return user || null;
      }

      return null;
    };

    // POST /api/feedback
    if (pathname === "/api/feedback" && method === "POST") {
      const body = await parseBody<{
        name?: string;
        email?: string;
        rating?: number;
        message?: string;
        category?: "feature" | "bug" | "latency" | "general";
        source?: string;
      }>();

      if (!body.message || !body.message.trim()) {
        return json({ error: "Feedback message cannot be empty." }, 400);
      }

      const feedback = await db.submitFeedback({
        message: body.message,
        ...(body.name ? { name: body.name } : {}),
        ...(body.email ? { email: body.email } : {}),
        ...(typeof body.rating === "number" ? { rating: body.rating } : {}),
        ...(body.category ? { category: body.category } : {}),
        ...(body.source ? { source: body.source } : {}),
      });

      return json({ success: true, feedback }, 201);
    }

    // POST /api/telemetry
    if (pathname === "/api/telemetry" && method === "POST") {
      const body = await parseBody<{
        eventType?: "dictation_sim" | "smart_qa" | "mic_test" | "download_click" | "page_view";
        metadata?: Record<string, unknown>;
      }>();

      if (body.eventType) {
        await db.recordTelemetry({
          eventType: body.eventType,
          ...(body.metadata ? { metadata: body.metadata } : {}),
        });
      }

      return json({ received: true });
    }

    // -------------------------------------------------------------
    // AUTH ENDPOINTS
    // -------------------------------------------------------------

    // POST /api/auth/login
    if (pathname === "/api/auth/login" && method === "POST") {
      const body = await parseBody<{ email?: string; password?: string }>();
      const { email, password } = body;

      if (!email || !password) {
        return json({ error: "Email and password are required." }, 400);
      }

      const cleanEmail = email.trim().toLowerCase();

      // Rate limit check: 5 attempts per minute per email / IP
      const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
      const rateKey = "login:" + cleanEmail + ":" + clientIp;
      const rateLimit = authEngine.checkRateLimit(rateKey, 5, 60000);
      if (!rateLimit.allowed) {
        return json(
          {
            error: "Too many login attempts. Please wait a moment before trying again.",
            remainingAttempts: 0,
          },
          429,
        );
      }

      const user = await db.findUserByEmail(cleanEmail);
      if (!user) {
        return json({ error: "Invalid email or password." }, 401);
      }

      // Verify password using scrypt (with legacy fallback for existing accounts)
      const isPasswordValid = await authEngine.verifyPassword(password, user.passwordHash || "");
      if (!isPasswordValid) {
        return json({ error: "Invalid email or password." }, 401);
      }

      // Reset rate limit upon successful authentication
      authEngine.resetRateLimit(rateKey);

      // Issue cryptographically secure 32-byte CSPRNG session token
      const userAgent = request.headers.get("user-agent") || undefined;
      const { token } = authEngine.createSession(user.id, "web", 30, {
        ...(userAgent ? { userAgent } : {}),
        ipAddress: clientIp,
      });

      return json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          provider: user.provider,
          isVerified: user.isVerified ?? false,
          tier: user.tier ?? "free",
          licenseKey: user.licenseKey,
          licenseActive: user.licenseActive ?? false,
          usageQuota: user.usageQuota,
          tokenQuota: user.tokenQuota,
        },
      });
    }

    // POST /api/auth/signup
    if (pathname === "/api/auth/signup" && method === "POST") {
      const body = await parseBody<{ email?: string; password?: string; name?: string }>();
      const { email, password, name } = body;

      if (!email || !password) {
        return json({ error: "Email and password are required." }, 400);
      }

      const cleanEmail = email.trim().toLowerCase();
      const existing = await db.findUserByEmail(cleanEmail);
      if (existing) {
        return json({ error: "An account with this email already exists." }, 409);
      }

      // Password hashing with random 16-byte salt using Node scrypt
      const passwordHash = await authEngine.hashPassword(password);
      const { token: verificationToken, pin } = authEngine.generateVerificationToken();
      const licenseKey = db.generateLicenseKey();
      const cleanName: string = (name && name.trim()) || cleanEmail.split("@")[0] || "User";

      const newUser: User = {
        id: "usr-" + Date.now(),
        name: cleanName,
        email: cleanEmail,
        avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=" + encodeURIComponent(cleanEmail),
        role: "user",
        provider: "local",
        passwordHash,
        isVerified: true, // Instant activation
        verificationPin: pin,
        verificationToken,
        verificationTokenExpiry: new Date(Date.now() + 3600000).toISOString(),
        tier: "pro", // Instant Pro evaluation access
        licenseKey,
        licenseActive: true,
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
        createdAt: new Date().toISOString(),
      };

      await db.createUser(newUser);

      // Issue cryptographically secure 32-byte CSPRNG session token
      const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
      const userAgent = request.headers.get("user-agent") || undefined;
      const { token } = authEngine.createSession(newUser.id, "web", 30, {
        ...(userAgent ? { userAgent } : {}),
        ipAddress: clientIp,
      });

      // Dispatch welcome thank-you email with license key & feedback channel
      mailer
        .sendWelcomeEmail(newUser.email, cleanName, licenseKey, newUser.tier, url.origin)
        .catch((err) => {
          console.warn("[VESPER Signup] Welcome email dispatch warning:", err);
        });

      return json({
        token,
        message:
          "Welcome to VESPER! Your account and software license are active. A welcome email with your license key has been dispatched.",
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          avatar: newUser.avatar,
          provider: newUser.provider,
          isVerified: newUser.isVerified,
          tier: newUser.tier,
          licenseKey: newUser.licenseKey,
          licenseActive: newUser.licenseActive,
          usageQuota: newUser.usageQuota,
          tokenQuota: newUser.tokenQuota,
        },
      });
    }

    // POST /api/auth/logout
    if (pathname === "/api/auth/logout" && method === "POST") {
      const authHeader = request.headers.get("Authorization") || "";
      const match = authHeader.match(/^Bearer\s+(.+)$/i);
      if (match && match[1]) {
        authEngine.revokeSession(match[1].trim());
      }
      return json({ success: true, message: "Logged out successfully." });
    }

    // POST /api/auth/google
    if (pathname === "/api/auth/google" && method === "POST") {
      return json(
        {
          success: false,
          error:
            "Google Sign-In is currently in progress. Please use email authentication — we are working on that.",
        },
        400,
      );
    }

    // POST /api/auth/send-verification
    if (pathname === "/api/auth/send-verification" && method === "POST") {
      const body = await parseBody<{ email?: string }>();
      const email = body.email?.trim().toLowerCase();

      if (!email) {
        return json({ error: "Email is required." }, 400);
      }

      let user = await db.findUserByEmail(email);
      const pin = Math.floor(100000 + Math.random() * 900000).toString();
      const verificationToken = Math.random().toString(36).slice(2) + Date.now().toString(36);
      const licenseKey = user?.licenseKey || db.generateLicenseKey();

      const fallbackName: string = email.split("@")[0] || "User";

      if (!user) {
        const newUser: User = {
          id: `usr-${Date.now()}`,
          name: fallbackName,
          email,
          role: "user",
          provider: "local",
          isVerified: false,
          verificationPin: pin,
          verificationToken,
          verificationTokenExpiry: new Date(Date.now() + 3600000).toISOString(),
          tier: "free",
          licenseKey,
          licenseActive: false,
          usageQuota: {
            totalSeconds: 3600,
            usedSeconds: 0,
            periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
          },
          createdAt: new Date().toISOString(),
        };
        await db.createUser(newUser);
        user = newUser;
      } else {
        await db.updateUser(user.id, {
          verificationPin: pin,
          verificationToken,
          verificationTokenExpiry: new Date(Date.now() + 3600000).toISOString(),
          licenseKey,
        });
      }

      const userName: string = user.name || fallbackName;
      const mailRes = await mailer.sendVerificationEmail(
        email,
        userName,
        verificationToken,
        pin,
        licenseKey,
        url.origin,
      );

      return json({
        success: true,
        message: `Verification PIN dispatched to ${email}.`,
        pin,
        simulatedPin: pin, // Available for development inspection
        messageId: mailRes.messageId,
      });
    }

    // POST /api/auth/verify-email
    if (pathname === "/api/auth/verify-email" && method === "POST") {
      const body = await parseBody<{
        email?: string;
        code?: string;
        token?: string;
        pin?: string;
      }>();
      const email = body.email?.trim().toLowerCase();
      const code = body.code || body.pin || body.token;

      if (!email || !code) {
        return json({ error: "Email and verification code/token are required." }, 400);
      }

      const result = await db.verifyUserEmail(email, code);
      if (!result.success || !result.user) {
        return json({ error: result.error || "Verification failed." }, 400);
      }

      return json({
        success: true,
        verified: true,
        message: "Email verified successfully! Software subscription license activated.",
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          isVerified: result.user.isVerified,
          tier: result.user.tier,
          licenseKey: result.user.licenseKey,
          licenseActive: result.user.licenseActive,
        },
        licenseKey: result.user.licenseKey,
        tier: result.user.tier,
      });
    }

    // GET /api/auth/verify-email (Direct email link click)
    if (pathname === "/api/auth/verify-email" && method === "GET") {
      const email = url.searchParams.get("email") || "";
      const token = url.searchParams.get("token") || "";

      if (email && token) {
        const result = await db.verifyUserEmail(email, token);
        if (result.success) {
          // Redirect to Guidance / Welcome page with verification parameter
          return Response.redirect(
            `${url.origin}/guidance?verified=true&license=${result.user?.licenseKey || ""}`,
            302,
          );
        }
      }

      return json({ error: "Invalid or expired email verification link." }, 400);
    }

    // POST /api/license/verify (Desktop App & Simulator License Gate)
    if (pathname === "/api/license/verify" && method === "POST") {
      const body = await parseBody<{
        licenseKey?: string;
        machineId?: string;
        machineName?: string;
      }>();
      const licenseKey = body.licenseKey?.trim().toUpperCase();

      if (!licenseKey) {
        return json({ valid: false, error: "License key is required." }, 400);
      }

      const user = await db.findUserByLicenseKey(licenseKey);
      if (!user) {
        return json(
          {
            valid: false,
            error: "License key not recognized. Register at vesper.com to generate your key.",
          },
          404,
        );
      }

      if (!user.isVerified) {
        return json(
          {
            valid: false,
            error: "Account unverified. Please verify your email to unlock desktop app usage.",
            requiresEmailVerification: true,
            email: user.email,
          },
          403,
        );
      }

      if (!user.licenseActive) {
        return json(
          {
            valid: false,
            error: "License key has been paused or expired. Upgrade your plan at vesper.com.",
          },
          403,
        );
      }

      // Record hardware machine binding
      if (body.machineId) {
        const boundDevices = Array.isArray(user.boundDevices) ? [...user.boundDevices] : [];
        const existingIdx = boundDevices.findIndex((d) => d.machineId === body.machineId);
        const existingDev = existingIdx >= 0 ? boundDevices[existingIdx] : undefined;
        if (existingDev) {
          existingDev.activatedAt = new Date().toISOString();
          if (body.machineName) existingDev.machineName = body.machineName;
        } else {
          boundDevices.push({
            machineId: body.machineId,
            machineName: body.machineName || "Windows Workstation",
            activatedAt: new Date().toISOString(),
          });
        }
        await db.updateUser(user.id, { boundDevices });
      }

      return json({
        valid: true,
        licenseKey: user.licenseKey,
        tier: user.tier,
        status: "active",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        quota: {
          totalSeconds: user.usageQuota?.totalSeconds ?? 36000,
          usedSeconds: user.usageQuota?.usedSeconds ?? 0,
          remainingSeconds: Math.max(
            0,
            (user.usageQuota?.totalSeconds ?? 36000) - (user.usageQuota?.usedSeconds ?? 0),
          ),
          remainingMinutes: Math.round(
            Math.max(
              0,
              (user.usageQuota?.totalSeconds ?? 36000) - (user.usageQuota?.usedSeconds ?? 0),
            ) / 60,
          ),
          periodReset:
            user.usageQuota?.periodReset || new Date(Date.now() + 30 * 86400000).toISOString(),
        },
        tokenQuota: {
          monthlyAllowance:
            user.tokenQuota?.monthlyAllowance ??
            (user.tier === "enterprise" ? 10000000 : user.tier === "pro" ? 5000000 : 500000),
          usedTokens: user.tokenQuota?.usedTokens ?? 0,
          remainingTokens: Math.max(
            0,
            (user.tokenQuota?.monthlyAllowance ?? 500000) - (user.tokenQuota?.usedTokens ?? 0),
          ),
          periodReset:
            user.tokenQuota?.periodReset || new Date(Date.now() + 30 * 86400000).toISOString(),
        },
        engineConfig: {
          neuralPipeline: "vesper-ultra-latency",
          hardwareAcceleration: "DirectML / CUDA / NPU",
          localFallback: true,
          latencyTargetMs: 140,
        },
      });
    }

    // GET /api/download/windows (Binary Distribution & Telemetry)
    if (pathname === "/api/download/windows" && (method === "GET" || method === "HEAD")) {
      const fs = await import("node:fs");
      const path = await import("node:path");

      const publicExe = path.resolve(process.cwd(), "public/downloads/VESPER-Setup-1.0.0.exe");
      const prodDistExe = path.resolve(process.cwd(), "../Production/dist/VESPER-Setup-1.0.0.exe");

      const exePath = fs.existsSync(publicExe)
        ? publicExe
        : fs.existsSync(prodDistExe)
          ? prodDistExe
          : null;

      if (exePath) {
        const stats = fs.statSync(exePath);
        if (method === "HEAD") {
          return new Response(null, {
            headers: {
              "Content-Type": "application/vnd.microsoft.portable-executable",
              "Content-Disposition": 'attachment; filename="VESPER-Setup-1.0.0.exe"',
              "Content-Length": stats.size.toString(),
              "Access-Control-Allow-Origin": "*",
            },
          });
        }
        const stream = fs.createReadStream(exePath);
        let isClosed = false;
        const readableStream = new ReadableStream({
          start(controller) {
            stream.on("data", (chunk) => {
              if (!isClosed) {
                try {
                  controller.enqueue(chunk);
                } catch {
                  isClosed = true;
                  stream.destroy();
                }
              }
            });
            stream.on("end", () => {
              if (!isClosed) {
                isClosed = true;
                controller.close();
              }
            });
            stream.on("error", (err) => {
              if (!isClosed) {
                isClosed = true;
                controller.error(err);
              }
            });
          },
          cancel() {
            isClosed = true;
            stream.destroy();
          },
        });

        return new Response(readableStream, {
          headers: {
            "Content-Type": "application/vnd.microsoft.portable-executable",
            "Content-Disposition": 'attachment; filename="VESPER-Setup-1.0.0.exe"',
            "Content-Length": stats.size.toString(),
            "Access-Control-Allow-Origin": "*",
          },
        });
      }

      // When running in serverless (e.g. Vercel) where 144MB binary is hosted on GitHub Releases
      return new Response(null, {
        status: 302,
        headers: {
          "Location": "https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/VESPER-Setup-1.0.0.exe",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // GET /api/geo (Free IP Geolocation & Localization via free-for.dev freeipapi.com)
    if (pathname === "/api/geo" && method === "GET") {
      const clientIp =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("cf-connecting-ip") ||
        "";
      try {
        if (clientIp && clientIp !== "127.0.0.1" && clientIp !== "::1") {
          const geoRes = await fetch(`https://freeipapi.com/api/json/${clientIp}`, {
            signal: AbortSignal.timeout(3000),
          });
          if (geoRes.ok) {
            const data = await geoRes.json();
            return json({
              ip: data.ipAddress || clientIp,
              countryCode: data.countryCode || "US",
              countryName: data.countryName || "United States",
              cityName: data.cityName || "Unknown",
              currency: data.currency?.code || "USD",
              timeZone: data.timeZone || "UTC",
              provider: "freeipapi.com (free-for.dev)",
            });
          }
        }
      } catch {
        // Graceful fallback on network timeout
      }

      return json({
        ip: "127.0.0.1",
        countryCode: "US",
        countryName: "United States",
        cityName: "Local Workstation",
        currency: "USD",
        timeZone: "UTC",
        provider: "local-fallback",
      });
    }

    // GET /api/auth/me
    if (pathname === "/api/auth/me" && method === "GET") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized. Missing, invalid, or expired Bearer token." }, 401);
      }

      return json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          provider: user.provider,
          tier: user.tier,
          licenseKey: user.licenseKey,
          licenseActive: user.licenseActive,
        },
      });
    }

    // -------------------------------------------------------------
    // CRM ENDPOINTS (Backed by MongoDB)
    // -------------------------------------------------------------

    // Helper: Authenticate admin request via Bearer token
    const authenticateAdmin = async (): Promise<User | null> => {
      const user = await authenticateUser();
      if (!user) return null;
      if (user.role === "admin") return user;
      return null;
    };

    // Strict RBAC Gate for Administrative & CRM Routes
    if (pathname.startsWith("/api/crm") || pathname.startsWith("/api/admin")) {
      const adminUser = await authenticateAdmin();
      if (!adminUser) {
        return json({ error: "Forbidden: Administrative access required." }, 403);
      }
    }

    // GET /api/crm/stats
    if (pathname === "/api/crm/stats" && method === "GET") {
      const stats = await db.getCrmStats();
      return json(stats);
    }

    // GET /api/crm/leads
    if (pathname === "/api/crm/leads" && method === "GET") {
      const q = url.searchParams.get("q")?.toLowerCase() || "";
      const statusFilter = url.searchParams.get("status") || "";

      let leads = await db.getAllLeads();

      if (statusFilter && statusFilter !== "All") {
        leads = leads.filter((l) => l.status === statusFilter);
      }

      if (q) {
        leads = leads.filter(
          (l) =>
            l.name.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q) ||
            (l.company && l.company.toLowerCase().includes(q)) ||
            (l.hardware && l.hardware.toLowerCase().includes(q)) ||
            l.useCase.toLowerCase().includes(q),
        );
      }

      return json({ leads, count: leads.length });
    }

    // POST /api/crm/leads
    if (pathname === "/api/crm/leads" && method === "POST") {
      const body = await parseBody();
      const leadInput = body as {
        name: string;
        email: string;
        company?: string;
        useCase?: string;
        platforms?: string[];
        hardware?: string;
        dealValue?: number;
        status?: LeadStatus;
        notes?: string;
      };

      if (!leadInput.name || !leadInput.email) {
        return json({ error: "Lead name and email are required." }, 400);
      }

      const newLead = await db.createLead({
        name: leadInput.name.trim(),
        email: leadInput.email.trim(),
        company: leadInput.company?.trim() || "",
        useCase: leadInput.useCase || "Developer / Engineer",
        platforms: leadInput.platforms || ["Windows Power User"],
        hardware: leadInput.hardware || "NVIDIA RTX / Intel NPU",
        status: leadInput.status || "New Lead",
        dealValue: leadInput.dealValue || 120,
        notes: leadInput.notes || "Lead generated via VESPER launchpad portal.",
      });

      return json({ lead: newLead }, 201);
    }

    // PATCH /api/crm/leads/:id
    if (pathname.startsWith("/api/crm/leads/") && method === "PATCH") {
      const leadId = pathname.replace("/api/crm/leads/", "");
      const body = await parseBody();
      const updates = body as Partial<Lead>;

      const updated = await db.updateLead(leadId, updates);
      if (!updated) {
        return json({ error: "Lead not found." }, 404);
      }

      return json({ lead: updated });
    }

    // DELETE /api/crm/leads/:id
    if (pathname.startsWith("/api/crm/leads/") && method === "DELETE") {
      const leadId = pathname.replace("/api/crm/leads/", "");
      const deleted = await db.deleteLead(leadId);
      if (!deleted) {
        return json({ error: "Lead not found." }, 404);
      }
      return json({ success: true, message: "Lead removed from CRM database." });
    }

    // -------------------------------------------------------------
    // ADMIN USERS & LICENSE MANAGEMENT ENDPOINTS
    // -------------------------------------------------------------

    // GET /api/admin/metrics (High-level real-time fleet, tokens, and revenue telemetry)
    if (pathname === "/api/admin/metrics" && method === "GET") {
      const users = await db.getAllUsers();
      const leads = await db.getAllLeads();
      const crmStats = await db.getCrmStats();

      const totalUsers = users.length;
      const activeWorkstations = users.filter((u) => u.licenseActive).length;
      const verifiedUsers = users.filter((u) => u.isVerified).length;
      const payingCustomers = users.filter(
        (u) => u.tier === "pro" || u.tier === "enterprise",
      ).length;
      const totalTokensBurned = users.reduce((acc, u) => acc + (u.tokenQuota?.usedTokens || 0), 0);
      const totalPromptTokens = users.reduce(
        (acc, u) => acc + (u.tokenQuota?.promptTokens || 0),
        0,
      );
      const totalCompletionTokens = users.reduce(
        (acc, u) => acc + (u.tokenQuota?.completionTokens || 0),
        0,
      );

      return json({
        success: true,
        metrics: {
          totalUsers,
          activeWorkstations,
          verifiedUsers,
          payingCustomers,
          totalTokensBurned,
          totalPromptTokens,
          totalCompletionTokens,
          pipelineValue: crmStats.totalPipelineValue || crmStats.pipelineValue || 0,
          totalLeads: leads.length,
          proTrials: crmStats.activeTrials || crmStats.proTrials || 0,
        },
      });
    }

    // GET /api/admin/users
    if (pathname === "/api/admin/users" && method === "GET") {
      const users = await db.getAllUsers();
      return json({
        success: true,
        users: users.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          avatar: u.avatar,
          provider: u.provider,
          isVerified: u.isVerified ?? false,
          tier: u.tier ?? "free",
          licenseKey: u.licenseKey,
          licenseActive: u.licenseActive ?? false,
          usageQuota: u.usageQuota,
          tokenQuota: u.tokenQuota,
          createdAt: u.createdAt,
        })),
      });
    }

    // PATCH /api/admin/users/:id
    if (pathname.startsWith("/api/admin/users/") && method === "PATCH") {
      const userId = pathname.replace("/api/admin/users/", "");
      const body = await parseBody<{
        tier?: UserTier;
        isVerified?: boolean;
        licenseActive?: boolean;
        regenerateLicense?: boolean;
      }>();

      const updates: Partial<User> = {};
      if (body.tier !== undefined) updates.tier = body.tier;
      if (body.isVerified !== undefined) updates.isVerified = body.isVerified;
      if (body.licenseActive !== undefined) updates.licenseActive = body.licenseActive;
      if (body.regenerateLicense) {
        updates.licenseKey = db.generateLicenseKey();
      }

      const updated = await db.updateUser(userId, updates);
      if (!updated) {
        return json({ error: "User not found." }, 404);
      }

      return json({ success: true, user: updated });
    }

    // POST /api/admin/invite
    if (pathname === "/api/admin/invite" && method === "POST") {
      const body = await parseBody<{
        email?: string;
        name?: string;
        tier?: UserTier;
      }>();

      const email = body.email?.trim().toLowerCase();
      const name = body.name?.trim() || "Developer";
      const tier: UserTier = body.tier || "pro";

      if (!email) {
        return json({ error: "Email is required." }, 400);
      }

      let user = await db.findUserByEmail(email);
      const licenseKey = user?.licenseKey || db.generateLicenseKey();

      if (!user) {
        user = {
          id: `usr-${Date.now()}`,
          name,
          email,
          role: "user",
          provider: "local",
          isVerified: true,
          tier,
          licenseKey,
          licenseActive: true,
          usageQuota: {
            totalSeconds: tier === "enterprise" ? 360000 : 72000,
            usedSeconds: 0,
            periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
          },
          createdAt: new Date().toISOString(),
        };
        await db.createUser(user);
      } else {
        await db.updateUser(user.id, {
          isVerified: true,
          licenseActive: true,
          tier,
        });
      }

      const mailRes = await mailer.sendInviteEmail(email, name, tier, licenseKey, url.origin);
      return json({
        success: true,
        message: `Invitation with ${tier.toUpperCase()} license sent to ${email}.`,
        licenseKey,
        messageId: mailRes.messageId,
      });
    }

    // -------------------------------------------------------------
    // AUTONOMOUS E2E VALIDATION AGENT TRIGGER
    // -------------------------------------------------------------

    // POST /api/admin/agent-audit
    if (pathname === "/api/admin/agent-audit" && method === "POST") {
      const { execFile } = await import("node:child_process");
      const path = await import("node:path");
      const fs = await import("node:fs");

      const scriptPath = path.resolve(process.cwd(), "scripts/vesper-validator-agent.mjs");
      const origin = url.origin || "http://localhost:8080";

      return new Promise<Response>((resolve) => {
        execFile("node", [scriptPath, origin], { timeout: 30000 }, (error, stdout, stderr) => {
          const reportPath = path.resolve(process.cwd(), "reports/e2e-audit-report.json");
          let reportData: unknown = null;
          try {
            if (fs.existsSync(reportPath)) {
              reportData = JSON.parse(fs.readFileSync(reportPath, "utf8"));
            }
          } catch {
            // ignore
          }

          resolve(
            json({
              success: !error,
              exitCode: error ? error.code : 0,
              stdout,
              stderr,
              report: reportData,
            }),
          );
        });
      });
    }

    // GET /api/admin/agent-audit
    if (pathname === "/api/admin/agent-audit" && method === "GET") {
      const path = await import("node:path");
      const fs = await import("node:fs");
      const reportPath = path.resolve(process.cwd(), "reports/e2e-audit-report.json");
      if (fs.existsSync(reportPath)) {
        const reportData = JSON.parse(fs.readFileSync(reportPath, "utf8"));
        return json({ success: true, report: reportData });
      }
      return json({ success: false, message: "No report generated yet." }, 404);
    }

    // -------------------------------------------------------------
    // TOKEN TELEMETRY & STRIPE AUTOMATED WEBHOOK GATEWAY
    // -------------------------------------------------------------

    // POST /api/telemetry/tokens
    if (pathname === "/api/telemetry/tokens" && method === "POST") {
      const body = await parseBody<{
        userId?: string;
        licenseKey?: string;
        promptTokens?: number;
        completionTokens?: number;
        totalTokens?: number;
        model?: string;
      }>();

      let targetUser: User | undefined;
      if (body.userId) {
        targetUser = await db.findUserById(body.userId);
      } else if (body.licenseKey) {
        targetUser = await db.findUserByLicenseKey(body.licenseKey);
      } else {
        // Fallback to active admin or first user if testing without auth
        const all = await db.getAllUsers();
        targetUser = all[0];
      }

      if (!targetUser) {
        return json(
          { error: "User or valid license key required to record token telemetry." },
          404,
        );
      }

      const pTokens = body.promptTokens || 0;
      const cTokens = body.completionTokens || 0;
      const tTokens = body.totalTokens || pTokens + cTokens;

      const updated = await db.recordUserTokens(targetUser.id, {
        promptTokens: pTokens,
        completionTokens: cTokens,
        totalTokens: tTokens,
      });

      return json({
        success: true,
        recorded: tTokens,
        tokenQuota: updated?.tokenQuota,
      });
    }

    // POST /api/stripe/webhook (Cryptographically Verified & Idempotent)
    if (pathname === "/api/stripe/webhook" && method === "POST") {
      const sigHeader = request.headers.get("stripe-signature");
      const rawText = await request.text();
      let event: any;

      // Verify cryptographic signature if Stripe secret is configured
      if (process.env["STRIPE_WEBHOOK_SECRET"]) {
        if (!sigHeader) {
          return json({ error: "Missing stripe-signature header" }, 400);
        }
        try {
          event = stripeService.verifyWebhookEvent(rawText, sigHeader);
        } catch (err) {
          console.warn("[Stripe Webhook] Signature verification failed:", err);
          return json({ error: "Invalid webhook signature" }, 400);
        }
      } else {
        try {
          event = JSON.parse(rawText);
        } catch {
          return json({ error: "Invalid JSON body" }, 400);
        }
      }

      const eventId =
        event?.id || "evt_sim_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
      const eventType = event?.type || "checkout.session.completed";

      // Idempotency: Reject duplicate webhook deliveries
      const isDuplicate = await db.isWebhookProcessed(eventId);
      if (isDuplicate) {
        return json({ received: true, deduplicated: true, eventId });
      }

      // Record event as processed to prevent double-crediting
      await db.recordProcessedWebhook(eventId, eventType, { id: eventId, type: eventType });

      // Handle Event Types
      const session = event?.data?.object;
      const customerEmail =
        session?.customer_email || session?.client_reference_id || session?.metadata?.email;
      const customerId = session?.customer || session?.id;
      const subscriptionId = session?.subscription || session?.id;

      const user = await db.findUserByStripe(customerId, subscriptionId, customerEmail);
      const eventCreated = event?.created || Math.round(Date.now() / 1000);

      // Webhook out-of-order protection: prevent older delayed events from overriding newer state
      if (
        user &&
        user.lastStripeEventCreated &&
        eventCreated < (user.lastStripeEventCreated as number)
      ) {
        console.warn(
          `[Stripe Webhook] Stale event ${eventId} (${eventCreated} < ${user.lastStripeEventCreated}) skipped.`,
        );
        return json({ received: true, eventId, eventType, skippedStale: true });
      }

      if (eventType === "checkout.session.completed") {
        if (user) {
          const tier = (session?.metadata?.tier || "pro") as UserTier;
          const allowance = tier === "enterprise" ? 25000000 : 5000000;
          const voiceSeconds = tier === "enterprise" ? 360000 : 72000;

          await db.updateUser(user.id, {
            tier,
            licenseActive: true,
            stripeCustomerId: customerId || user.stripeCustomerId,
            stripeSubscriptionId: subscriptionId || user.stripeSubscriptionId,
            subscriptionStatus: "active",
            lastStripeEventCreated: eventCreated,
            usageQuota: {
              totalSeconds: voiceSeconds,
              usedSeconds: user.usageQuota?.usedSeconds || 0,
              periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
            },
            tokenQuota: {
              monthlyAllowance: allowance,
              usedTokens: user.tokenQuota?.usedTokens || 0,
              promptTokens: user.tokenQuota?.promptTokens || 0,
              completionTokens: user.tokenQuota?.completionTokens || 0,
              periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
            },
          });
          mailer
            .sendWelcomeEmail(user.email, user.name, user.licenseKey, tier, url.origin)
            .catch(() => {});
          return json({ success: true, upgraded: true, userId: user.id, eventId });
        }
      } else if (eventType === "invoice.paid") {
        if (user) {
          // Recurring renewal payment succeeded: reset monthly token and voice usage
          const currentAllowance = user.tokenQuota?.monthlyAllowance || 5000000;
          const voiceAllowance = user.usageQuota?.totalSeconds || 72000;
          await db.updateUser(user.id, {
            subscriptionStatus: "active",
            licenseActive: true,
            lastStripeEventCreated: eventCreated,
            usageQuota: {
              totalSeconds: voiceAllowance,
              usedSeconds: 0, // Reset for new billing period
              periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
            },
            tokenQuota: {
              monthlyAllowance: currentAllowance,
              usedTokens: 0, // Reset for new billing period
              promptTokens: 0,
              completionTokens: 0,
              periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
            },
          });
          return json({ success: true, renewed: true, userId: user.id, eventId });
        }
      } else if (eventType === "invoice.payment_failed") {
        if (user) {
          await db.updateUser(user.id, {
            subscriptionStatus: "past_due",
            lastStripeEventCreated: eventCreated,
          });
          return json({ success: true, status: "past_due", userId: user.id, eventId });
        }
      } else if (eventType === "invoice.payment_action_required") {
        if (user) {
          await db.updateUser(user.id, {
            subscriptionStatus: "incomplete",
            lastStripeEventCreated: eventCreated,
          });
          return json({
            success: true,
            status: "incomplete",
            requiresAction: true,
            userId: user.id,
            eventId,
          });
        }
      } else if (eventType === "customer.subscription.updated") {
        if (user) {
          const subStatus = session?.status || "active";
          const isCancelAtPeriodEnd = session?.cancel_at_period_end === true;
          await db.updateUser(user.id, {
            subscriptionStatus:
              subStatus === "canceled"
                ? "canceled"
                : subStatus === "past_due"
                  ? "past_due"
                  : "active",
            licenseActive: subStatus === "active" || subStatus === "trialing",
            cancelAtPeriodEnd: isCancelAtPeriodEnd,
            lastStripeEventCreated: eventCreated,
          });
          return json({
            success: true,
            updated: true,
            status: subStatus,
            userId: user.id,
            eventId,
          });
        }
      } else if (eventType === "customer.subscription.deleted") {
        if (user) {
          await db.updateUser(user.id, {
            tier: "free",
            subscriptionStatus: "canceled",
            licenseActive: false,
            lastStripeEventCreated: eventCreated,
          });
          return json({ success: true, downgraded: true, userId: user.id, eventId });
        }
      } else if (eventType === "customer.subscription.paused") {
        if (user) {
          await db.updateUser(user.id, {
            subscriptionStatus: "canceled",
            licenseActive: false,
            lastStripeEventCreated: eventCreated,
          });
          return json({ success: true, paused: true, userId: user.id, eventId });
        }
      } else if (eventType === "customer.subscription.resumed") {
        if (user) {
          await db.updateUser(user.id, {
            subscriptionStatus: "active",
            licenseActive: true,
            lastStripeEventCreated: eventCreated,
          });
          return json({ success: true, resumed: true, userId: user.id, eventId });
        }
      } else if (eventType === "charge.refunded") {
        if (user) {
          await db.updateUser(user.id, {
            tier: "free",
            subscriptionStatus: "canceled",
            licenseActive: false,
            lastStripeEventCreated: eventCreated,
          });
          return json({ success: true, refunded: true, userId: user.id, eventId });
        }
      } else if (eventType === "charge.dispute.created") {
        if (user) {
          await db.updateUser(user.id, {
            subscriptionStatus: "past_due",
            licenseActive: false,
            lastStripeEventCreated: eventCreated,
          });
          return json({ success: true, dispute: true, userId: user.id, eventId });
        }
      }

      return json({ received: true, eventId, eventType });
    }

    // -------------------------------------------------------------
    // SAAS BILLING & STRIPE INTEGRATION ENDPOINTS
    // -------------------------------------------------------------

    // GET /api/billing/plans
    if (pathname === "/api/billing/plans" && method === "GET") {
      const plans = stripeService.getAllPlans();
      return json({ success: true, plans });
    }

    // POST /api/billing/checkout
    if (pathname === "/api/billing/checkout" && method === "POST") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized. Please sign in to subscribe." }, 401);
      }

      const body = await parseBody<{ tier?: "pro" | "enterprise" }>();
      const tier = body.tier || "pro";

      try {
        const session = await stripeService.createCheckoutSession({
          userId: user.id,
          email: user.email,
          tier,
          origin: url.origin,
          ...(user.stripeCustomerId ? { existingCustomerId: user.stripeCustomerId as string } : {}),
        });

        return json({
          success: true,
          url: session.url,
          sessionId: session.sessionId,
          mode: session.mode,
        });
      } catch (err) {
        return json({ error: "Checkout session creation failed", details: String(err) }, 500);
      }
    }

    // POST /api/billing/portal
    if (pathname === "/api/billing/portal" && method === "POST") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized." }, 401);
      }

      if (!user.stripeCustomerId) {
        return json(
          {
            error: "No active Stripe customer found. Upgrade your subscription first.",
            canUpgrade: true,
          },
          400,
        );
      }

      try {
        const portal = await stripeService.createPortalSession({
          customerId: user.stripeCustomerId as string,
          returnUrl: url.origin + "/dashboard",
        });
        return json({ success: true, url: portal.url, mode: portal.mode });
      } catch (err) {
        return json({ error: "Billing portal creation failed", details: String(err) }, 500);
      }
    }

    // -------------------------------------------------------------
    // DEVICE MANAGEMENT & DESKTOP PAIRING ENDPOINTS
    // -------------------------------------------------------------

    // GET /api/devices
    if (pathname === "/api/devices" && method === "GET") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized." }, 401);
      }

      const devices = await db.getBoundDevices(user.id);
      const maxDevices = user.tier === "enterprise" ? 10 : user.tier === "pro" ? 3 : 1;
      return json({
        success: true,
        devices,
        maxDevices,
        activeCount: devices.filter((d) => !d.revoked).length,
      });
    }

    // POST /api/devices/revoke
    if (pathname === "/api/devices/revoke" && method === "POST") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized." }, 401);
      }

      const body = await parseBody<{ machineId?: string }>();
      if (!body.machineId) {
        return json({ error: "Machine ID is required." }, 400);
      }

      const res = await db.revokeDevice(user.id, body.machineId);
      if (!res.success) {
        return json({ error: res.error || "Failed to revoke device." }, 400);
      }

      return json({ success: true, machineId: body.machineId, message: "Workstation revoked." });
    }

    // POST /api/desktop/pairing-code (Generate short-lived 5-minute single-use code)
    if (pathname === "/api/desktop/pairing-code" && method === "POST") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized. Web session required." }, 401);
      }

      const pairing = authEngine.generatePairingCode(user.id);
      return json({
        success: true,
        code: pairing.code,
        expiresAt: pairing.expiresAt,
        ttlSeconds: 300,
      });
    }

    // POST /api/desktop/pair (Pair desktop workstation via pairing code or credentials)
    if (pathname === "/api/desktop/pair" && method === "POST") {
      const body = await parseBody<{
        code?: string;
        email?: string;
        password?: string;
        licenseKey?: string;
        machineId?: string;
        machineName?: string;
      }>();

      let user: User | undefined;
      const machineId = body.machineId || "desktop-workstation-" + Date.now();
      const machineName = body.machineName || "Windows Desktop";

      // 1. Consume short-lived 6-digit pairing code if provided
      if (body.code) {
        const pairedUserId = authEngine.consumePairingCode(body.code.trim(), machineId);
        if (!pairedUserId) {
          return json({ error: "Invalid, expired, or already consumed pairing code." }, 401);
        }
        user = await db.findUserById(pairedUserId);
      } else if (body.licenseKey) {
        user = await db.findUserByLicenseKey(body.licenseKey.trim().toUpperCase());
      } else if (body.email && body.password) {
        const u = await db.findUserByEmail(body.email.trim().toLowerCase());
        if (u) {
          const isValid = await authEngine.verifyPassword(body.password, u.passwordHash || "");
          if (isValid) {
            user = u;
          }
        }
      }

      if (!user) {
        return json({ error: "Invalid credentials, pairing code, or license key." }, 401);
      }

      const bindRes = await db.bindDevice(user.id, machineId, machineName);
      if (!bindRes.success) {
        return json({ error: bindRes.error || "Device limit exceeded." }, 403);
      }

      // Issue long-lived desktop session token (vdesk_...)
      const { token } = authEngine.createSession(user.id, "desktop", 90, {
        userAgent: request.headers.get("user-agent") || undefined,
        ipAddress:
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desktop-client",
      });

      return json({
        success: true,
        token,
        licenseKey: user.licenseKey,
        tier: user.tier,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          tier: user.tier,
        },
        devices: bindRes.devices,
      });
    }

    // -------------------------------------------------------------
    // CLOUD AI PROXY & USAGE METERING ENDPOINTS
    // -------------------------------------------------------------

    // GET /api/usage
    if (pathname === "/api/usage" && method === "GET") {
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized." }, 401);
      }

      const summary = await db.getUsageSummary(user.id);
      return json({ success: true, usage: summary });
    }

    // -------------------------------------------------------------
    // POST /api/ai/transcribe (Metered, Rate-Limited, Authenticated Audio Transcription Gateway)
    // -------------------------------------------------------------
    if (pathname === "/api/ai/transcribe" && method === "POST") {
      // 1. Authenticate user / paired desktop client
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized. Please authenticate your desktop client." }, 401);
      }

      // 2. Rate limiting (max 60 requests / minute)
      if (!checkAiRateLimit(user.id, 60, 60000)) {
        return json({ error: "Rate limit exceeded. Maximum 60 requests per minute." }, 429);
      }

      // 3. Resolve voice entitlements & remaining quota
      const entitlements = await db.checkEntitlements(user.id);
      if (!entitlements.canUseCloudSpeech) {
        return json(
          {
            error: "Cloud voice quota exhausted or subscription inactive. Upgrade to Pro for cloud voice.",
            remainingSeconds: entitlements.remainingSeconds,
            tier: entitlements.tier,
            subscriptionStatus: entitlements.subscriptionStatus,
          },
          429,
        );
      }

      // 4. Parse request (Supports multipart/form-data or application/json base64)
      const contentType = request.headers.get("content-type") || "";
      let audioBlob: Blob | null = null;
      let model = "whisper-large-v3-turbo";
      let prompt = "";
      let language = "auto";
      let reportedDuration = 0;

      if (contentType.includes("multipart/form-data")) {
        try {
          const formData = await request.formData();
          const file = formData.get("file") || formData.get("audio");
          if (file && typeof file === "object" && "arrayBuffer" in file) {
            audioBlob = file as Blob;
          }
          model = (formData.get("model") as string) || model;
          prompt = (formData.get("prompt") as string) || prompt;
          language = (formData.get("language") as string) || language;
          const dur = formData.get("durationSeconds");
          if (dur) reportedDuration = parseFloat(String(dur)) || 0;
        } catch {
          return json({ error: "Failed to parse multipart form data." }, 400);
        }
      } else {
        const body = await parseBody<{
          audioBase64?: string;
          mimeType?: string;
          model?: string;
          prompt?: string;
          language?: string;
          durationSeconds?: number;
        }>();
        if (body.audioBase64) {
          const binaryBuf = Buffer.from(body.audioBase64, "base64");
          audioBlob = new Blob([binaryBuf], { type: body.mimeType || "audio/webm" });
        }
        if (body.model) model = body.model;
        if (body.prompt) prompt = body.prompt;
        if (body.language) language = body.language;
        if (body.durationSeconds) reportedDuration = body.durationSeconds;
      }

      if (!audioBlob || (audioBlob.size && audioBlob.size === 0)) {
        return json({ error: "Audio data is required and must not be empty." }, 400);
      }

      // 25MB max size limit to prevent buffer exhaustion attacks
      if (audioBlob.size > 25 * 1024 * 1024) {
        return json({ error: "Audio payload exceeds maximum limit of 25MB." }, 413);
      }

      // 5. Dispatch to Groq Cloud Whisper or test mock
      const groqKey = process.env.GROQ_API_KEY;
      let transcribedText = "";
      // Calculate authoritative duration: either reported/measured or estimated from byte size (16kHz 16-bit mono PCM ~32kB/sec)
      let authoritativeDuration = reportedDuration > 0 ? reportedDuration : Math.max(1, Math.round(audioBlob.size / 32000));

      if (groqKey && !groqKey.startsWith("gsk_production_key_here") && !groqKey.startsWith("gsk_test")) {
        try {
          const groqFormData = new FormData();
          groqFormData.append("file", audioBlob, "audio.webm");
          groqFormData.append("model", model);
          if (prompt) groqFormData.append("prompt", prompt);
          if (language && language !== "auto") groqFormData.append("language", language);
          groqFormData.append("response_format", "verbose_json");

          const groqRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${groqKey.trim()}`,
            },
            body: groqFormData,
          });

          if (!groqRes.ok) {
            const errBody = await groqRes.text().catch(() => "");
            console.warn(`[VESPER Gateway] Groq STT failed: ${groqRes.status} ${errBody}`);
            return json({ error: `Groq transcription service error (${groqRes.status})` }, 502);
          }

          const groqData = await groqRes.json();
          transcribedText = (groqData.text || "").trim();
          if (typeof groqData.duration === "number" && groqData.duration > 0) {
            authoritativeDuration = groqData.duration;
          }
        } catch (groqErr: any) {
          console.error("[VESPER Gateway] Network error reaching Groq STT:", groqErr);
          return json({ error: "Failed to connect to Groq STT upstream" }, 502);
        }
      } else {
        // Test / offline simulation
        transcribedText = prompt ? `Transcribed audio with context: ${prompt}` : "VESPER managed cloud transcription verified [Test Engine]";
        if (authoritativeDuration <= 0) authoritativeDuration = 3;
      }

      // 6. Server-Enforced Quota Deduction (Accurate Duration)
      const secondsToDeduct = Math.max(1, Math.ceil(authoritativeDuration));
      const quotaResult = await db.consumeVoiceQuotaAtomic(
        user.id,
        secondsToDeduct,
        "speech_to_text"
      );

      if (!quotaResult.success) {
        return json(
          {
            error: quotaResult.error || "Monthly cloud voice quota exceeded.",
            remainingSeconds: quotaResult.remainingSeconds,
            requiredSeconds: secondsToDeduct,
          },
          429,
        );
      }

      // 7. Return transcribed text and authoritative remaining seconds
      return json({
        success: true,
        text: transcribedText,
        durationSeconds: secondsToDeduct,
        remainingSeconds: quotaResult.remainingSeconds,
        tier: entitlements.tier,
      });
    }

    // -------------------------------------------------------------
    // POST /api/ai/complete (Metered, Rate-Limited, Idempotent & Server-Authoritative Billing)
    // -------------------------------------------------------------
    if (pathname === "/api/ai/complete" && method === "POST") {
      // 1. Authenticate user
      const user = await authenticateUser();
      if (!user) {
        return json({ error: "Unauthorized. Please authenticate your desktop client." }, 401);
      }

      // 2. Rate limiting (max 60 requests / minute)
      if (!checkAiRateLimit(user.id, 60, 60000)) {
        return json({ error: "Rate limit exceeded. Maximum 60 requests per minute." }, 429);
      }

      // 3. Idempotency check: Prevent duplicate token deduction on network retries
      const idempotencyKey =
        request.headers.get("idempotency-key") || request.headers.get("x-idempotency-key");
      if (idempotencyKey) {
        const isDuplicate = await db.isWebhookProcessed(idempotencyKey);
        if (isDuplicate) {
          const freshEntitlements = await db.checkEntitlements(user.id);
          return json({
            success: true,
            deduplicated: true,
            completion: "VESPER Cloud AI Response (Idempotent replay)",
            remainingTokens: freshEntitlements.remainingTokens,
            tier: freshEntitlements.tier,
          });
        }
      }

      // 4. Resolve current entitlements
      const entitlements = await db.checkEntitlements(user.id);
      if (!entitlements.canUseCloudAI) {
        return json(
          {
            error: "Cloud AI token allowance exhausted or subscription inactive. Upgrade to Pro.",
            remainingTokens: entitlements.remainingTokens,
            tier: entitlements.tier,
            subscriptionStatus: entitlements.subscriptionStatus,
          },
          429,
        );
      }

      // 5. Validate request
      const body = await parseBody<{
        prompt?: string;
        context?: string;
        systemPrompt?: string;
        taskType?: string;
        maxTokens?: number;
        model?: string;
        mode?: "cloud" | "local";
      }>();

      // Separate local processing from cloud processing ($0 cloud cost for local processing)
      if (
        body.mode === "local" ||
        body.taskType === "local_whisper" ||
        body.taskType === "local_rag"
      ) {
        return json({
          success: true,
          localCompute: true,
          completion: "VESPER Local Compute Pipeline Executed (0 Cloud Tokens Billed)",
          usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
          remainingTokens: entitlements.remainingTokens,
          tier: entitlements.tier,
        });
      }

      if (!body.prompt || !body.prompt.trim()) {
        return json({ error: "Prompt is required." }, 400);
      }

      // 6. Execute completion via Groq Cloud or test simulation
      const groqKey = process.env.GROQ_API_KEY;
      let completionText = "";
      let promptTokens = 0;
      let completionTokens = 0;
      let totalTokens = 0;

      if (groqKey && !groqKey.startsWith("gsk_production_key_here") && !groqKey.startsWith("gsk_test")) {
        try {
          const model = body.model || "llama-3.3-70b-versatile";
          const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqKey.trim()}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                ...(body.systemPrompt ? [{ role: "system", content: body.systemPrompt }] : []),
                ...(body.context ? [{ role: "system", content: "Active Application Context:\n" + body.context }] : []),
                { role: "user", content: body.prompt },
              ],
              temperature: 0.1,
              max_tokens: Math.min(body.maxTokens || 1024, 2048),
            }),
          });

          if (!groqRes.ok) {
            const errBody = await groqRes.text().catch(() => "");
            console.warn(`[VESPER Gateway] Groq completion failed: ${groqRes.status} ${errBody}`);
            return json({ error: `Groq AI completion error (${groqRes.status})` }, 502);
          }

          const groqData = await groqRes.json();
          completionText = groqData.choices?.[0]?.message?.content?.trim() || "";
          promptTokens = groqData.usage?.prompt_tokens ?? Math.max(50, Math.round((body.prompt.length + (body.context?.length || 0)) / 4));
          completionTokens = groqData.usage?.completion_tokens ?? Math.max(20, Math.round(completionText.length / 4));
          totalTokens = groqData.usage?.total_tokens ?? (promptTokens + completionTokens);
        } catch (fetchErr: any) {
          console.error("[VESPER Gateway] Network error reaching Groq:", fetchErr);
          return json({ error: "Failed to connect to Groq AI upstream" }, 502);
        }
      } else {
        // Test / offline simulation: Server calculates authoritative token count
        completionText = "VESPER Managed Cloud AI Response for: " + body.prompt.slice(0, 100);
        promptTokens = Math.max(50, Math.round((body.prompt.length + (body.context?.length || 0)) / 4));
        completionTokens = Math.min(body.maxTokens || 100, 200);
        totalTokens = promptTokens + completionTokens;
      }

      // Check quota availability before deduction
      if (entitlements.remainingTokens < totalTokens) {
        return json(
          {
            error: "Insufficient token quota for this request.",
            remainingTokens: entitlements.remainingTokens,
            requiredTokens: totalTokens,
          },
          429,
        );
      }

      // 7. Atomic Quota Reservation & Deduction
      const quotaResult = await db.consumeTokenQuotaAtomic(
        user.id,
        totalTokens,
        body.taskType || "cloud_completion",
      );

      if (!quotaResult.success) {
        return json(
          {
            error: quotaResult.error || "Insufficient token quota for this request.",
            remainingTokens: quotaResult.remainingTokens,
            requiredTokens: totalTokens,
          },
          429,
        );
      }

      // Mark idempotency key if provided
      if (idempotencyKey) {
        await db.recordProcessedWebhook(idempotencyKey, "ai_completion", {
          userId: user.id,
          tokens: totalTokens,
        });
      }

      // 8. Return response without exposing secrets
      return json({
        success: true,
        completion: completionText,
        usage: {
          promptTokens,
          completionTokens,
          totalTokens,
        },
        remainingTokens: quotaResult.remainingTokens,
        tier: entitlements.tier,
      });
    }

    // 404 for unknown /api/ route
    return json({ error: `Endpoint ${method} ${pathname} not found.` }, 404);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error("API error:", errorMsg);
    return json({ error: "Internal Server Error", details: errorMsg }, 500);
  }
}
