import { getMongoCollection } from "./mongodb";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export interface SessionRecord {
  id: string;
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  userAgent?: string;
  ipAddress?: string;
  clientType: "web" | "desktop";
}

export interface PairingCodeRecord {
  code: string;
  userId: string;
  expiresAt: string;
  consumed: boolean;
  machineId?: string;
}

export interface RateLimitEntry {
  count: number;
  resetAt: number;
}

class AuthEngine {
  constructor() {
    this.loadFromDisk();
  }
  private sessions: Map<string, SessionRecord> = new Map(); // tokenHash -> SessionRecord
  private pairingCodes: Map<string, PairingCodeRecord> = new Map(); // code -> PairingCodeRecord
  private rateLimits: Map<string, RateLimitEntry> = new Map(); // key -> RateLimitEntry

  private getStorePath(): string {
    return path.resolve(process.cwd(), ".data/vesper-sessions.json");
  }

  public saveToDisk(): void {
    try {
      const storePath = this.getStorePath();
      const dir = path.dirname(storePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const data = {
        sessions: Array.from(this.sessions.entries()),
        pairingCodes: Array.from(this.pairingCodes.entries()),
      };
      fs.writeFileSync(storePath, JSON.stringify(data, null, 2), "utf8");
    } catch {
      // Best-effort in edge or memory environments
    }
  }

  public simulateRestart(): void {
    this.sessions.clear();
    this.pairingCodes.clear();
    this.loadFromDisk();
  }

  public loadFromDisk(): void {
    try {
      const storePath = this.getStorePath();
      if (fs.existsSync(storePath)) {
        const raw = fs.readFileSync(storePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.sessions)) {
          this.sessions = new Map(parsed.sessions);
        }
        if (Array.isArray(parsed.pairingCodes)) {
          this.pairingCodes = new Map(parsed.pairingCodes);
        }
      }
    } catch {
      // Best-effort
    }
  }

  /**
   * Hashes a password using Node.js crypto.scrypt with a random 16-byte salt.
   * Format: scrypt:<saltHex>:<hashHex>
   */
  public async hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString("hex");
    return new Promise((resolve, reject) => {
      crypto.scrypt(password, salt, 64, (err, derivedKey) => {
        if (err) reject(err);
        resolve(`scrypt:${salt}:${derivedKey.toString("hex")}`);
      });
    });
  }

  /**
   * Verifies a candidate password against a stored scrypt or legacy hash.
   */
  public async verifyPassword(candidate: string, storedHash: string): Promise<boolean> {
    if (!storedHash) return false;

    // Handle scrypt formatted hash
    if (storedHash.startsWith("scrypt:")) {
      const parts = storedHash.split(":");
      const salt = parts[1];
      const expectedHashHex = parts[2];
      if (!salt || !expectedHashHex) return false;

      return new Promise((resolve) => {
        crypto.scrypt(candidate, salt, 64, (err, derivedKey) => {
          if (err) return resolve(false);
          const candidateBuffer = derivedKey;
          const expectedBuffer = Buffer.from(expectedHashHex, "hex");
          if (candidateBuffer.length !== expectedBuffer.length) return resolve(false);
          resolve(crypto.timingSafeEqual(candidateBuffer, expectedBuffer));
        });
      });
    }

    // Fallback for legacy development plaintext hashes
    if (storedHash === candidate) {
      return true;
    }

    return false;
  }

  /**
   * Creates a cryptographically secure session token (32-byte CSPRNG).
   * Generates token in base64url format and stores SHA-256 hash in session store.
   */

  /**
   * MongoDB-backed async session creation
   */
  public async createSessionAsync(
    userId: string,
    clientType: "web" | "desktop" = "web",
    ttlDays: number = 30,
    metadata?: { userAgent?: string; ipAddress?: string },
  ): Promise<{ token: string; session: SessionRecord }> {
    const raw = this.createSession(userId, clientType, ttlDays, metadata);
    try {
      const col = await getMongoCollection<SessionRecord>("sessions");
      if (col) {
        await col.insertOne({ ...raw.session });
      }
    } catch (err) {
      console.warn("[AuthEngine] Failed to write session to MongoDB:", err);
    }
    return raw;
  }

  /**
   * MongoDB-backed async session validation (with memory cache fallback)
   */
  public async validateSessionAsync(token: string): Promise<SessionRecord | null> {
    if (!token || typeof token !== "string") return null;
    const tokenHash = this.hashToken(token);
    let session = this.sessions.get(tokenHash);

    if (!session) {
      try {
        const col = await getMongoCollection<SessionRecord>("sessions");
        if (col) {
          const found = await col.findOne({ tokenHash });
          if (found) {
            session = found as unknown as SessionRecord;
            this.sessions.set(tokenHash, session);
          }
        }
      } catch {}
    }

    if (!session) return null;
    if (session.revokedAt) return null;
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      this.sessions.delete(tokenHash);
      return null;
    }

    return session;
  }

  /**
   * MongoDB-backed async pairing code generation
   */
  public async generatePairingCodeAsync(
    userId: string,
  ): Promise<{ code: string; expiresAt: string }> {
    const res = this.generatePairingCode(userId);
    try {
      const col = await getMongoCollection<PairingCodeRecord>("pairing_codes");
      if (col) {
        await col.insertOne({
          code: res.code,
          userId,
          expiresAt: res.expiresAt,
          consumed: false,
        });
      }
    } catch {}
    return res;
  }

  /**
   * Database-enforced atomic pairing code consumption
   */
  public async consumePairingCodeAsync(code: string, machineId: string): Promise<string | null> {
    try {
      const col = await getMongoCollection<PairingCodeRecord>("pairing_codes");
      if (col) {
        const res = await col.findOneAndUpdate(
          {
            code,
            consumed: false,
            expiresAt: { $gt: new Date().toISOString() },
          },
          {
            $set: {
              consumed: true,
              machineId,
              consumedAt: new Date().toISOString(),
            },
          },
          { returnDocument: "before" },
        );
        if (res && res.userId) {
          this.pairingCodes.delete(code);
          this.saveToDisk();
          return res.userId;
        }
        return null;
      }
    } catch {}

    // Fallback to local atomic method
    return this.consumePairingCode(code, machineId);
  }

  public createSession(
    userId: string,
    clientType: "web" | "desktop" = "web",
    ttlDays: number = 30,
    metadata?: { userAgent?: string; ipAddress?: string },
  ): { token: string; session: SessionRecord } {
    // 32 bytes cryptographic random token
    const rawToken = crypto.randomBytes(32).toString("base64url");
    const prefix = clientType === "desktop" ? "vdesk_" : "vweb_";
    const token = `${prefix}${rawToken}`;

    const tokenHash = this.hashToken(token);
    const now = Date.now();
    const expiresAt = new Date(now + ttlDays * 86400000).toISOString();

    const session: SessionRecord = {
      id: `sess_${crypto.randomBytes(12).toString("hex")}`,
      tokenHash,
      userId,
      createdAt: new Date(now).toISOString(),
      expiresAt,
      clientType,
      ...(metadata?.userAgent ? { userAgent: metadata.userAgent } : {}),
      ...(metadata?.ipAddress ? { ipAddress: metadata.ipAddress } : {}),
    };

    this.sessions.set(tokenHash, session);
    this.saveToDisk();
    return { token, session };
  }

  /**
   * Validates a session token and returns the corresponding session record if active.
   */
  public validateSession(token: string): SessionRecord | null {
    if (!token || typeof token !== "string") return null;

    const tokenHash = this.hashToken(token);
    const session = this.sessions.get(tokenHash);

    if (!session) return null;

    // Check if session has been explicitly revoked
    if (session.revokedAt) return null;

    // Check if session has expired
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      this.sessions.delete(tokenHash);
      this.saveToDisk();
      return null;
    }

    return session;
  }

  /**
   * Revokes a session immediately.
   */
  public revokeSession(token: string): boolean {
    const tokenHash = this.hashToken(token);
    const session = this.sessions.get(tokenHash);
    if (!session) return false;
    session.revokedAt = new Date().toISOString();
    this.saveToDisk();
    return true;
  }

  /**
   * Revokes all active sessions for a specific user (e.g. on password change).
   */
  public revokeAllUserSessions(userId: string): number {
    let count = 0;
    const now = new Date().toISOString();
    for (const session of this.sessions.values()) {
      if (session.userId === userId && !session.revokedAt) {
        session.revokedAt = now;
        count++;
      }
    }
    return count;
  }

  /**
   * Generates a 6-digit short-lived desktop pairing code with a 5-minute TTL.
   */
  public generatePairingCode(userId: string): { code: string; expiresAt: string } {
    // Cryptographically secure 6-digit integer
    const codeNum = crypto.randomInt(100000, 999999);
    const code = codeNum.toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 min TTL

    this.pairingCodes.set(code, {
      code,
      userId,
      expiresAt,
      consumed: false,
    });
    this.saveToDisk();
    return { code, expiresAt };
  }

  /**
   * Consumes a single-use pairing code and binds desktop workstation.
   */
  public consumePairingCode(code: string, machineId: string): string | null {
    const record = this.pairingCodes.get(code);
    if (!record) return null;

    if (record.consumed) return null;
    if (new Date(record.expiresAt).getTime() < Date.now()) {
      this.pairingCodes.delete(code);
      return null;
    }

    record.consumed = true;
    record.machineId = machineId;
    this.pairingCodes.delete(code);
    this.saveToDisk();
    return record.userId;
  }

  /**
   * IP and user-level sliding window rate limiter.
   * Returns true if request is allowed, false if limit exceeded.
   */
  public checkRateLimit(
    key: string,
    maxAttempts: number = 5,
    windowMs: number = 60000,
  ): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const entry = this.rateLimits.get(key);

    if (!entry || now > entry.resetAt) {
      this.rateLimits.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, remaining: maxAttempts - 1 };
    }

    if (entry.count >= maxAttempts) {
      return { allowed: false, remaining: 0 };
    }

    entry.count++;
    return { allowed: true, remaining: maxAttempts - entry.count };
  }

  public resetRateLimit(key: string): void {
    this.rateLimits.delete(key);
  }

  /**
   * Generates a single-use, secure verification token for email verification.
   */
  public generateVerificationToken(): { token: string; pin: string; tokenHash: string } {
    const rawToken = crypto.randomBytes(24).toString("hex");
    const pin = crypto.randomInt(100000, 999999).toString();
    const tokenHash = this.hashToken(rawToken);
    return { token: rawToken, pin, tokenHash };
  }

  private hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}

export const authEngine = new AuthEngine();
