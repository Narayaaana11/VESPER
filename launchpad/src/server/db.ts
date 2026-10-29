import fs from 'fs';
import path from 'path';
import { getMongoCollection, pingMongo, getMongoStatus } from "./mongodb";
import { getPlanConfig } from "./plans";

export type UserTier = "free" | "pro" | "enterprise";

export interface BoundDevice {
  machineId: string;
  machineName?: string;
  activatedAt: string;
  revoked?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | undefined;
  role: "admin" | "user";
  provider: "local" | "google";
  passwordHash?: string | undefined;
  isVerified: boolean;
  verificationToken?: string | undefined;
  verificationPin?: string | undefined;
  verificationTokenExpiry?: string | undefined;
  tier: UserTier;
  licenseKey: string;
  licenseActive: boolean;
  usageQuota: {
    totalSeconds: number;
    usedSeconds: number;
    periodReset: string;
  };
  tokenQuota?: {
    monthlyAllowance: number;
    usedTokens: number;
    promptTokens: number;
    completionTokens: number;
    periodReset: string;
  };
  boundDevices?: BoundDevice[];
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: string;
  createdAt: string;
  [key: string]: unknown;
}

export type LeadStatus =
  "New Lead" | "Contacted" | "Qualified" | "Pro Trial" | "Closed Won" | "Enterprise Pilot" | "Lost";

export interface Lead {
  id: string;
  name: string;
  email: string;
  company?: string | undefined;
  useCase: string;
  platforms: string[];
  hardware?: string | undefined;
  status: LeadStatus;
  stage?: string;
  score?: number;
  lastContacted?: string;
  dealValue: number; // in USD
  notes: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  [key: string]: unknown;
}

export interface CrmStats {
  totalLeads: number;
  totalPipelineValue: number;
  pipelineValue?: number | undefined;
  activeTrials: number;
  proTrials?: number | undefined;
  qualifiedLeads?: number | undefined;
  conversionRate: number;
  leadsByStatus: Record<LeadStatus, number>;
}

export interface UserFeedback {
  id: string;
  name?: string | undefined;
  email?: string | undefined;
  category: "feature" | "bug" | "latency" | "general";
  rating: number; // 1-5
  message: string;
  source: string;
  createdAt: string;
  [key: string]: unknown;
}

export interface TelemetryEvent {
  id: string;
  eventType: "dictation_sim" | "smart_qa" | "mic_test" | "download_click" | "page_view";
  metadata?: Record<string, unknown> | undefined;
  timestamp: string;
  [key: string]: unknown;
}

class Database {
  private inMemoryUsers: Map<string, User> = new Map();
  private inMemoryLeads: Map<string, Lead> = new Map();
  private inMemoryProcessedWebhooks: Set<string> = new Set();
  private inMemoryUsage: Map<string, any[]> = new Map();
  private userLocks: Map<string, Promise<any>> = new Map();
  private initialized = false;
  private initializingPromise: Promise<void> | null = null;

  constructor() {
    this.seedFallbackData();
    this.loadFromDisk();
  }

  public getStorePath(): string {
    return path.resolve(process.cwd(), '.data/vesper-store.json');
  }

  public saveToDisk(): void {
    try {
      const storePath = this.getStorePath();
      const dir = path.dirname(storePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const data = {
        users: Array.from(this.inMemoryUsers.entries()),
        leads: Array.from(this.inMemoryLeads.entries()),
        processedWebhooks: Array.from(this.inMemoryProcessedWebhooks.values()),
        usage: Array.from(this.inMemoryUsage.entries()),
      };
      fs.writeFileSync(storePath, JSON.stringify(data, null, 2), 'utf8');
    } catch {}
  }

  public simulateRestart(): void {
    this.inMemoryUsers.clear();
    this.inMemoryProcessedWebhooks.clear();
    this.inMemoryLeads.clear();
    this.inMemoryUsage.clear();
    this.loadFromDisk();
  }

  public loadFromDisk(): void {
    try {
      const storePath = this.getStorePath();
      if (fs.existsSync(storePath)) {
        const raw = fs.readFileSync(storePath, 'utf8');
        const data = JSON.parse(raw);
        if (Array.isArray(data.users)) this.inMemoryUsers = new Map(data.users);
        if (Array.isArray(data.leads)) this.inMemoryLeads = new Map(data.leads);
        if (Array.isArray(data.processedWebhooks)) this.inMemoryProcessedWebhooks = new Set(data.processedWebhooks);
        if (Array.isArray(data.usage)) this.inMemoryUsage = new Map(data.usage);
      }
    } catch {}
  }

  private seedFallbackData() {
    // System Administrator Root Account
    const adminEmail = (process.env["ADMIN_EMAIL"] || "narayana@vesper.com").toLowerCase().trim();
    const adminPassword = process.env["ADMIN_PASSWORD"] || "Narayana@11";
    const adminUser: User = {
      id: "usr-admin-narayana",
      name: "Narayana",
      email: adminEmail,
      avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=NarayanaAdmin",
      role: "admin",
      provider: "local",
      passwordHash: adminPassword,
      isVerified: true,
      tier: "enterprise",
      licenseKey: "VESPER-ADMN-2026-ROOT",
      licenseActive: true,
      usageQuota: {
        totalSeconds: 360000,
        usedSeconds: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
      tokenQuota: {
        monthlyAllowance: 10000000,
        usedTokens: 0,
        promptTokens: 0,
        completionTokens: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      },
      createdAt: new Date().toISOString(),
    };
    this.inMemoryUsers.set(adminUser.id, adminUser);
    this.inMemoryLeads.clear();
  }

  public async ensureInitialized(): Promise<void> {
    if (this.initialized) return;
    if (this.initializingPromise) return this.initializingPromise;

    this.initializingPromise = (async () => {
      try {
        const usersCol = await getMongoCollection<User>("users");
        const leadsCol = await getMongoCollection<Lead>("leads");

        if (usersCol && leadsCol) {
          // Check if users collection needs initial seeding
          const userCount = await usersCol.countDocuments();
          if (userCount === 0) {
            const seedUsers = Array.from(this.inMemoryUsers.values());
            await usersCol.insertMany(seedUsers);
            console.log(
              `[MongoDB] Seeded root admin user into Atlas collection 'users'.`,
            );
          } else {
            const users = await usersCol.find({}).toArray();
            this.inMemoryUsers.clear();
            users.forEach((u) => this.inMemoryUsers.set(u.id, u));
          }

          // Sync real leads from database (no dummy seeding)
          const leads = await leadsCol.find({}).toArray();
          this.inMemoryLeads.clear();
          leads.forEach((l) => this.inMemoryLeads.set(l.id, l));
        }
      } catch (err) {
        console.warn("[MongoDB] Initialization failed, continuing with in-memory cache:", err);
      } finally {
        this.initialized = true;
      }
    })();

    return this.initializingPromise;
  }

  // ---------------------------------------------------------------------------
  // User Operations
  // ---------------------------------------------------------------------------
  public async findUserByEmail(email: string): Promise<User | undefined> {
    await this.ensureInitialized();
    const cleanEmail = email.trim().toLowerCase();

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        const found = await usersCol.findOne({ email: cleanEmail });
        if (found) {
          this.inMemoryUsers.set(found.id, found);
          return found;
        }
      }
    } catch {
      // Degrade to memory
    }

    for (const u of this.inMemoryUsers.values()) {
      if (u.email.toLowerCase() === cleanEmail) return u;
    }
    return undefined;
  }

  public async findUserById(id: string): Promise<User | undefined> {
    await this.ensureInitialized();

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        const found = await usersCol.findOne({ id });
        if (found) {
          this.inMemoryUsers.set(found.id, found);
          return found;
        }
      }
    } catch {
      // Degrade to memory
    }

    return this.inMemoryUsers.get(id);
  }

  public async findUserByLicenseKey(licenseKey: string): Promise<User | undefined> {
    await this.ensureInitialized();
    const cleanKey = licenseKey.trim().toUpperCase();

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        const found = await usersCol.findOne({ licenseKey: cleanKey });
        if (found) {
          this.inMemoryUsers.set(found.id, found);
          return found;
        }
      }
    } catch {
      // Degrade to memory
    }

    for (const u of this.inMemoryUsers.values()) {
      if (u.licenseKey && u.licenseKey.toUpperCase() === cleanKey) return u;
    }
    return undefined;
  }

  public async createUser(user: User): Promise<User> {
    await this.ensureInitialized();
    this.inMemoryUsers.set(user.id, user);

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        await usersCol.insertOne({ ...user });
      }
    } catch (err) {
      console.warn("[MongoDB] createUser failed to write to Atlas, cached locally:", err);
    }

    return user;
  }

  public async getAllUsers(): Promise<User[]> {
    await this.ensureInitialized();

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        const docs = await usersCol.find({}).sort({ createdAt: -1 }).toArray();
        if (docs.length > 0) {
          this.inMemoryUsers.clear();
          docs.forEach((u) => this.inMemoryUsers.set(u.id, u));
          return docs;
        }
      }
    } catch {
      // Fallback
    }

    return Array.from(this.inMemoryUsers.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  public async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    await this.ensureInitialized();
    const current = await this.findUserById(id);
    if (!current) return undefined;

    const updated: User = {
      ...current,
      ...updates,
    };
    this.inMemoryUsers.set(id, updated);

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        await usersCol.updateOne({ id }, { $set: { ...updates } });
      }
    } catch (err) {
      console.warn("[MongoDB] updateUser Atlas write failed:", err);
    }

    return updated;
  }


  public async findUserByStripe(
    customerId?: string,
    subscriptionId?: string,
    email?: string
  ): Promise<User | undefined> {
    await this.ensureInitialized();
    if (email) {
      const byEmail = await this.findUserByEmail(email.toLowerCase().trim());
      if (byEmail) return byEmail;
    }

    const allUsers = await this.getAllUsers();
    if (customerId || subscriptionId) {
      const matched = allUsers.find(
        (u) =>
          Boolean(customerId && u.stripeCustomerId === customerId) ||
          Boolean(subscriptionId && u.stripeSubscriptionId === subscriptionId)
      );
      if (matched) return matched;
    }
    return undefined;
  }

  public async recordUserTokens(
    userId: string,
    tokens: { promptTokens: number; completionTokens: number; totalTokens: number }
  ): Promise<User | undefined> {
    const user = await this.findUserById(userId);
    if (!user) return undefined;

    const currentQuota = user.tokenQuota || {
      monthlyAllowance: user.tier === "enterprise" ? 10000000 : user.tier === "pro" ? 5000000 : 500000,
      usedTokens: 0,
      promptTokens: 0,
      completionTokens: 0,
      periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
    };

    const updatedQuota = {
      ...currentQuota,
      usedTokens: currentQuota.usedTokens + (tokens.totalTokens || (tokens.promptTokens + tokens.completionTokens)),
      promptTokens: currentQuota.promptTokens + (tokens.promptTokens || 0),
      completionTokens: currentQuota.completionTokens + (tokens.completionTokens || 0),
    };

    return await this.updateUser(userId, { tokenQuota: updatedQuota });
  }

  public async findUserByLicenseKey(licenseKey: string): Promise<User | undefined> {
    await this.ensureInitialized();
    const cleanKey = licenseKey.trim().toUpperCase();

    try {
      const usersCol = await getMongoCollection<User>("users");
      if (usersCol) {
        const found = await usersCol.findOne({ licenseKey: cleanKey });
        if (found) {
          this.inMemoryUsers.set(found.id, found);
          return found;
        }
      }
    } catch {
      // Fallback
    }

    for (const u of this.inMemoryUsers.values()) {
      if (u.licenseKey.toUpperCase() === cleanKey) return u;
    }
    return undefined;
  }

  public async verifyUserEmail(
    email: string,
    tokenOrPin: string,
  ): Promise<{ success: boolean; user?: User | undefined; error?: string | undefined }> {
    await this.ensureInitialized();
    const cleanEmail = email.trim().toLowerCase();
    const cleanInput = tokenOrPin.trim();

    const user = await this.findUserByEmail(cleanEmail);
    if (!user) {
      return { success: false, error: "No account registered with this email address." };
    }

    if (user.isVerified) {
      return { success: true, user };
    }

    const matchesToken = user.verificationToken && user.verificationToken === cleanInput;
    const matchesPin = user.verificationPin && user.verificationPin === cleanInput;

    if (!matchesToken && !matchesPin) {
      return { success: false, error: "Invalid verification PIN or security token." };
    }

    if (user.verificationTokenExpiry && new Date(user.verificationTokenExpiry) < new Date()) {
      return { success: false, error: "Verification token has expired. Request a new code." };
    }

    const updated = await this.updateUser(user.id, {
      isVerified: true,
      licenseActive: true,
      verificationToken: undefined,
      verificationPin: undefined,
      verificationTokenExpiry: undefined,
    });

    return { success: true, user: updated ?? user };
  }

  public generateLicenseKey(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const segment = () =>
      Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
    return `VESPER-${segment()}-${segment()}-${segment()}`;
  }

  // ---------------------------------------------------------------------------
  // Lead Operations
  // ---------------------------------------------------------------------------
  public async getAllLeads(): Promise<Lead[]> {
    await this.ensureInitialized();

    try {
      const leadsCol = await getMongoCollection<Lead>("leads");
      if (leadsCol) {
        const docs = await leadsCol.find({}).sort({ createdAt: -1 }).toArray();
        if (docs.length > 0) {
          this.inMemoryLeads.clear();
          docs.forEach((d) => this.inMemoryLeads.set(d.id, d));
          return docs;
        }
      }
    } catch {
      // Fallback
    }

    return Array.from(this.inMemoryLeads.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  public async findLeadById(id: string): Promise<Lead | undefined> {
    await this.ensureInitialized();

    try {
      const leadsCol = await getMongoCollection<Lead>("leads");
      if (leadsCol) {
        const found = await leadsCol.findOne({ id });
        if (found) {
          this.inMemoryLeads.set(found.id, found);
          return found;
        }
      }
    } catch {
      // Fallback
    }

    return this.inMemoryLeads.get(id);
  }

  public async createLead(
    leadData: Omit<Lead, "id" | "createdAt" | "updatedAt" | "position">,
  ): Promise<Lead> {
    await this.ensureInitialized();

    const id = `lead-${Date.now()}`;
    const position = this.inMemoryLeads.size + 1;
    const now = new Date().toISOString();
    const newLead: Lead = {
      ...leadData,
      id,
      position,
      createdAt: now,
      updatedAt: now,
    } as Lead;

    this.inMemoryLeads.set(id, newLead);

    try {
      const leadsCol = await getMongoCollection<Lead>("leads");
      if (leadsCol) {
        await leadsCol.insertOne({ ...newLead });
        console.log(`[MongoDB] Successfully persisted lead ${id} (${newLead.email}) to Atlas.`);
      }
    } catch (err) {
      console.warn("[MongoDB] createLead write to Atlas failed, retained locally:", err);
    }

    return newLead;
  }

  public async updateLead(
    id: string,
    updates: Partial<Omit<Lead, "id" | "createdAt">>,
  ): Promise<Lead | undefined> {
    await this.ensureInitialized();

    const current = this.inMemoryLeads.get(id);
    if (!current) return undefined;

    const updated: Lead = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.inMemoryLeads.set(id, updated);

    try {
      const leadsCol = await getMongoCollection<Lead>("leads");
      if (leadsCol) {
        await leadsCol.updateOne({ id }, { $set: { ...updates, updatedAt: updated.updatedAt } });
      }
    } catch (err) {
      console.warn("[MongoDB] updateLead Atlas write failed:", err);
    }

    return updated;
  }

  public async deleteLead(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const existed = this.inMemoryLeads.delete(id);

    try {
      const leadsCol = await getMongoCollection<Lead>("leads");
      if (leadsCol) {
        const res = await leadsCol.deleteOne({ id });
        return (res.deletedCount ?? 0) > 0 || existed;
      }
    } catch (err) {
      console.warn("[MongoDB] deleteLead Atlas write failed:", err);
    }

    return existed;
  }

  public async getCrmStats(): Promise<CrmStats> {
    const leads = await this.getAllLeads();
    const leadsByStatus: Record<LeadStatus, number> = {
      "New Lead": 0,
      Contacted: 0,
      Qualified: 0,
      "Pro Trial": 0,
      "Closed Won": 0,
      "Enterprise Pilot": 0,
      Lost: 0,
    };

    let totalValue = 0;
    let closedCount = 0;

    for (const l of leads) {
      if (leadsByStatus[l.status] !== undefined) {
        leadsByStatus[l.status]++;
      }
      totalValue += l.dealValue || 0;
      if (l.status === "Closed Won" || l.status === "Enterprise Pilot") {
        closedCount++;
      }
    }

    const conversionRate = leads.length > 0 ? Math.round((closedCount / leads.length) * 100) : 0;

    return {
      totalLeads: leads.length,
      totalPipelineValue: totalValue,
      pipelineValue: totalValue,
      activeTrials: leadsByStatus["Pro Trial"] || 0,
      proTrials: leadsByStatus["Pro Trial"] || 0,
      qualifiedLeads: leadsByStatus["Qualified"] || 0,
      conversionRate,
      leadsByStatus,
    };
  }

  // ---------------------------------------------------------------------------
  // User Feedback & Telemetry
  // ---------------------------------------------------------------------------
  public async submitFeedback(input: {
    name?: string;
    email?: string;
    category?: "feature" | "bug" | "latency" | "general";
    rating?: number;
    message: string;
    source?: string;
  }): Promise<UserFeedback> {
    const feedback: UserFeedback = {
      id: `fb-${Date.now()}`,
      name: input.name?.trim() || "Anonymous Builder",
      email: input.email?.trim() || "",
      category: input.category || "general",
      rating: input.rating || 5,
      message: input.message.trim(),
      source: input.source || "launchpad-web",
      createdAt: new Date().toISOString(),
    };

    try {
      const col = await getMongoCollection<UserFeedback>("feedback");
      if (col) {
        await col.insertOne({ ...feedback });
        console.log(`[MongoDB] Feedback recorded in Atlas: ${feedback.id}`);
      }
    } catch (err) {
      console.warn("[MongoDB] submitFeedback failed to record to Atlas:", err);
    }

    return feedback;
  }

  public async recordTelemetry(event: {
    eventType: TelemetryEvent["eventType"];
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    try {
      const col = await getMongoCollection<TelemetryEvent>("telemetry");
      if (col) {
        await col.insertOne({
          id: `tel-${Date.now()}`,
          eventType: event.eventType,
          metadata: event.metadata || {},
          timestamp: new Date().toISOString(),
        });
      }
    } catch {
      // Best-effort telemetry
    }
  }

  // ---------------------------------------------------------------------------
  // Database Health Status
  // ---------------------------------------------------------------------------

  public async isWebhookProcessed(eventId: string): Promise<boolean> {
    if (this.inMemoryProcessedWebhooks.has(eventId)) return true;
    try {
      const col = await getMongoCollection<any>("processed_webhooks");
      if (col) {
        const found = await col.findOne({ eventId });
        return Boolean(found);
      }
    } catch {}
    return false;
  }

  public async recordProcessedWebhook(
    eventId: string,
    eventType: string,
    metadata?: Record<string, unknown>
  ): Promise<boolean> {
    if (this.inMemoryProcessedWebhooks.has(eventId)) return false;
    this.inMemoryProcessedWebhooks.add(eventId);
    this.saveToDisk();

    try {
      const col = await getMongoCollection<any>("processed_webhooks");
      if (col) {
        await col.insertOne({
          eventId,
          eventType,
          metadata: metadata || {},
          timestamp: new Date().toISOString(),
        });
      }
    } catch {}

    return true;
  }

  public async getBoundDevices(userId: string): Promise<any[]> {
    const user = await this.findUserById(userId);
    if (!user || !user.boundDevices) return [];
    return user.boundDevices;
  }

  public async bindDevice(
    userId: string,
    machineId: string,
    machineName?: string
  ): Promise<{ success: boolean; devices?: any[]; error?: string }> {
    const user = await this.findUserById(userId);
    if (!user) {
      return { success: false, error: "User not found." };
    }

    const maxDevices = getPlanConfig(user.tier).limits.maxDevices;
    const devices = Array.isArray(user.boundDevices) ? [...user.boundDevices] : [];
    const existingIdx = devices.findIndex((d: any) => d.machineId === machineId);
    const existingDev = existingIdx >= 0 ? devices[existingIdx] : undefined;

    if (existingDev) {
      existingDev.activatedAt = new Date().toISOString();
      existingDev.revoked = false;
      if (machineName) existingDev.machineName = machineName;
    } else {
      const activeCount = devices.filter((d: any) => !d.revoked).length;
      if (activeCount >= maxDevices) {
        return {
          success: false,
          error: "Device limit reached (" + activeCount + "/" + maxDevices + " workstations). Upgrade to Pro or revoke an active machine.",
        };
      }
      devices.push({
        machineId,
        machineName: machineName || "Windows Workstation",
        activatedAt: new Date().toISOString(),
        revoked: false,
      });
    }

    await this.updateUser(userId, { boundDevices: devices });
    return { success: true, devices };
  }

  public async revokeDevice(userId: string, machineId: string): Promise<{ success: boolean; error?: string }> {
    const user = await this.findUserById(userId);
    if (!user || !user.boundDevices) {
      return { success: false, error: "Device or user not found." };
    }

    const devices = user.boundDevices.map((d: any) => {
      if (d.machineId === machineId) {
        return { ...d, revoked: true };
      }
      return d;
    });

    await this.updateUser(userId, { boundDevices: devices });
    return { success: true };
  }

  public async recordUsage(
    userId: string,
    metric: string,
    amount: number,
    details?: string
  ): Promise<boolean> {
    const user = await this.findUserById(userId);
    if (!user) return false;

    const entry = {
      id: "usg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      metric,
      amount,
      timestamp: new Date().toISOString(),
      ...(details ? { details } : {}),
    };

    const userUsage = this.inMemoryUsage.get(userId) || [];
    userUsage.push(entry);
    this.inMemoryUsage.set(userId, userUsage);

    if (metric === "tokens" && user.tokenQuota) {
      await this.recordUserTokens(userId, {
        promptTokens: Math.round(amount * 0.7),
        completionTokens: Math.round(amount * 0.3),
        totalTokens: amount,
      });
    }

    return true;
  }

  public async getUsageSummary(userId: string): Promise<Record<string, unknown>> {
    const user = await this.findUserById(userId);
    if (!user) return { error: "User not found" };

    const planLimits = getPlanConfig(user.tier).limits;
    const tokenQuota = user.tokenQuota || {
      monthlyAllowance: planLimits.monthlyTokens,
      usedTokens: 0,
      promptTokens: 0,
      completionTokens: 0,
      periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
    };

    const usageQuota = user.usageQuota || {
      totalSeconds: planLimits.monthlyVoiceMinutes * 60,
      usedSeconds: 0,
      periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
    };

    const boundDevices = user.boundDevices || [];
    const activeDevices = boundDevices.filter((d: any) => !d.revoked);

    return {
      tier: user.tier || "free",
      licenseKey: user.licenseKey,
      licenseActive: user.licenseActive ?? false,
      subscriptionStatus: user.subscriptionStatus || (user.licenseActive ? "active" : "inactive"),
      devices: {
        totalBound: boundDevices.length,
        active: activeDevices.length,
        maxAllowed: planLimits.maxDevices,
        list: boundDevices,
      },
      tokens: {
        allowance: tokenQuota.monthlyAllowance,
        used: tokenQuota.usedTokens,
        remaining: Math.max(0, tokenQuota.monthlyAllowance - tokenQuota.usedTokens),
        percentageUsed: Math.min(
          100,
          Math.round((tokenQuota.usedTokens / tokenQuota.monthlyAllowance) * 100)
        ),
        periodReset: tokenQuota.periodReset,
      },
      voiceSeconds: {
        allowance: usageQuota.totalSeconds,
        used: usageQuota.usedSeconds,
        remaining: Math.max(0, usageQuota.totalSeconds - usageQuota.usedSeconds),
        percentageUsed: Math.min(
          100,
          Math.round((usageQuota.usedSeconds / usageQuota.totalSeconds) * 100)
        ),
        periodReset: usageQuota.periodReset,
      },
    };
  }

  public async runWithUserLock<T>(userId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.userLocks.get(userId) || Promise.resolve();
    let release: (() => void) | undefined;
    const next = new Promise<void>((resolve) => {
      release = resolve;
    });

    this.userLocks.set(
      userId,
      prev.then(
        () => next,
        () => next
      )
    );

    try {
      await prev;
      return await fn();
    } finally {
      if (release) release();
      if (this.userLocks.get(userId) === next) {
        this.userLocks.delete(userId);
      }
    }
  }

  public async consumeTokenQuotaAtomic(
    userId: string,
    tokensToConsume: number,
    taskType = "cloud_completion"
  ): Promise<{ success: boolean; remainingTokens: number; error?: string }> {
    try {
      const col = await getMongoCollection<User>("users");
      if (col) {
        const user = await this.findUserById(userId);
        if (!user) {
          return { success: false, remainingTokens: 0, error: "User not found." };
        }

        const allowance =
          user.tokenQuota?.monthlyAllowance ?? getPlanConfig(user.tier).limits.monthlyTokens;
        const currentUsed = user.tokenQuota?.usedTokens ?? 0;

        if (currentUsed + tokensToConsume > allowance) {
          return {
            success: false,
            remainingTokens: Math.max(0, allowance - currentUsed),
            error: "Monthly token quota exceeded. Please upgrade your plan.",
          };
        }

        const promptTokens = Math.round(tokensToConsume * 0.7);
        const completionTokens = Math.max(0, tokensToConsume - promptTokens);

        const updated = await (col as any).findOneAndUpdate(
          {
            id: userId,
            $expr: {
              $lte: [
                { $add: [{ $ifNull: ["$tokenQuota.usedTokens", 0] }, tokensToConsume] },
                allowance,
              ],
            },
          },
          {
            $inc: {
              "tokenQuota.usedTokens": tokensToConsume,
              "tokenQuota.promptTokens": promptTokens,
              "tokenQuota.completionTokens": completionTokens,
            },
          },
          { returnDocument: "after" }
        );

        if (!updated) {
          const fresh = await col.findOne({ id: userId });
          const freshUsed = fresh?.tokenQuota?.usedTokens ?? currentUsed;
          return {
            success: false,
            remainingTokens: Math.max(0, allowance - freshUsed),
            error: "Monthly token quota exceeded. Please upgrade your plan.",
          };
        }

        this.inMemoryUsers.set(userId, updated);
        this.saveToDisk();

        const entry = {
          id: "usg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
          userId,
          metric: "tokens",
          amount: tokensToConsume,
          timestamp: new Date().toISOString(),
          details: taskType,
        };
        try {
          const usageCol = await getMongoCollection<any>("usage_records");
          if (usageCol) await usageCol.insertOne(entry);
        } catch {}

        const finalUsed = updated.tokenQuota?.usedTokens ?? currentUsed + tokensToConsume;
        return {
          success: true,
          remainingTokens: Math.max(0, allowance - finalUsed),
        };
      }
    } catch (err) {
      console.warn("[MongoDB] Atomic quota deduction fallen back to local lock:", err);
    }

    return this.runWithUserLock(userId, async () => {
      const user = await this.findUserById(userId);
      if (!user) {
        return { success: false, remainingTokens: 0, error: "User not found." };
      }

      const allowance =
        user.tokenQuota?.monthlyAllowance ?? getPlanConfig(user.tier).limits.monthlyTokens;
      const used = user.tokenQuota?.usedTokens ?? 0;
      const remaining = Math.max(0, allowance - used);

      if (used + tokensToConsume > allowance) {
        return {
          success: false,
          remainingTokens: remaining,
          error: "Monthly token quota exceeded. Please upgrade your plan.",
        };
      }

      const promptTokens = Math.round(tokensToConsume * 0.7);
      const completionTokens = Math.max(0, tokensToConsume - promptTokens);

      const currentQuota = user.tokenQuota || {
        monthlyAllowance: allowance,
        usedTokens: 0,
        promptTokens: 0,
        completionTokens: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      };

      const updatedQuota = {
        ...currentQuota,
        usedTokens: used + tokensToConsume,
        promptTokens: currentQuota.promptTokens + promptTokens,
        completionTokens: currentQuota.completionTokens + completionTokens,
      };

      await this.updateUser(userId, { tokenQuota: updatedQuota });

      const entry = {
        id: "usg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        metric: "tokens",
        amount: tokensToConsume,
        timestamp: new Date().toISOString(),
        details: taskType,
      };
      const userUsage = this.inMemoryUsage.get(userId) || [];
      userUsage.push(entry);
      this.inMemoryUsage.set(userId, userUsage);

      return {
        success: true,
        remainingTokens: Math.max(0, allowance - (used + tokensToConsume)),
      };
    });
  }

  public async consumeVoiceQuotaAtomic(
    userId: string,
    secondsToConsume: number,
    taskType = "speech_to_text"
  ): Promise<{ success: boolean; remainingSeconds: number; error?: string }> {
    try {
      const col = await getMongoCollection<User>("users");
      if (col) {
        const user = await this.findUserById(userId);
        if (!user) {
          return { success: false, remainingSeconds: 0, error: "User not found." };
        }

        const allowance =
          user.usageQuota?.totalSeconds ?? (getPlanConfig(user.tier).limits.monthlyVoiceMinutes * 60);
        const currentUsed = user.usageQuota?.usedSeconds ?? 0;

        if (currentUsed + secondsToConsume > allowance) {
          return {
            success: false,
            remainingSeconds: Math.max(0, allowance - currentUsed),
            error: "Monthly cloud voice quota exceeded. Please upgrade your plan.",
          };
        }

        const updated = await (col as any).findOneAndUpdate(
          {
            id: userId,
            $expr: {
              $lte: [
                { $add: [{ $ifNull: ["$usageQuota.usedSeconds", 0] }, secondsToConsume] },
                allowance,
              ],
            },
          },
          {
            $inc: {
              "usageQuota.usedSeconds": secondsToConsume,
            },
          },
          { returnDocument: "after" }
        );

        if (!updated) {
          const fresh = await col.findOne({ id: userId });
          const freshUsed = fresh?.usageQuota?.usedSeconds ?? currentUsed;
          return {
            success: false,
            remainingSeconds: Math.max(0, allowance - freshUsed),
            error: "Monthly cloud voice quota exceeded. Please upgrade your plan.",
          };
        }

        this.inMemoryUsers.set(userId, updated);
        this.saveToDisk();

        const entry = {
          id: "usg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
          userId,
          metric: "seconds",
          amount: secondsToConsume,
          timestamp: new Date().toISOString(),
          details: taskType,
        };
        try {
          const usageCol = await getMongoCollection<any>("usage_records");
          if (usageCol) await usageCol.insertOne(entry);
        } catch {}

        const finalUsed = updated.usageQuota?.usedSeconds ?? currentUsed + secondsToConsume;
        return {
          success: true,
          remainingSeconds: Math.max(0, allowance - finalUsed),
        };
      }
    } catch (err) {
      console.warn("[MongoDB] Atomic voice quota deduction fallen back to local lock:", err);
    }

    return this.runWithUserLock(userId, async () => {
      const user = await this.findUserById(userId);
      if (!user) {
        return { success: false, remainingSeconds: 0, error: "User not found." };
      }

      const allowance =
        user.usageQuota?.totalSeconds ?? (getPlanConfig(user.tier).limits.monthlyVoiceMinutes * 60);
      const used = user.usageQuota?.usedSeconds ?? 0;
      const remaining = Math.max(0, allowance - used);

      if (used + secondsToConsume > allowance) {
        return {
          success: false,
          remainingSeconds: remaining,
          error: "Monthly cloud voice quota exceeded. Please upgrade your plan.",
        };
      }

      const currentQuota = user.usageQuota || {
        totalSeconds: allowance,
        usedSeconds: 0,
        periodReset: new Date(Date.now() + 30 * 86400000).toISOString(),
      };

      const updatedQuota = {
        ...currentQuota,
        usedSeconds: used + secondsToConsume,
      };

      await this.updateUser(userId, { usageQuota: updatedQuota });

      const entry = {
        id: "usg-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        metric: "seconds",
        amount: secondsToConsume,
        timestamp: new Date().toISOString(),
        details: taskType,
      };
      const userUsage = this.inMemoryUsage.get(userId) || [];
      userUsage.push(entry);
      this.inMemoryUsage.set(userId, userUsage);

      return {
        success: true,
        remainingSeconds: Math.max(0, allowance - (used + secondsToConsume)),
      };
    });
  }

  public async checkEntitlements(userId: string): Promise<any> {
    const user = await this.findUserById(userId);
    if (!user) {
      return {
        tier: "free",
        licenseActive: false,
        canUseCloudAI: false,
        remainingTokens: 0,
        remainingSeconds: 0,
        maxDevices: 1,
        subscriptionStatus: "inactive",
      };
    }

    const subStatus = user.subscriptionStatus || (user.licenseActive ? "active" : "inactive");
    const isSubscriptionValid =
      subStatus === "active" || subStatus === "trialing" || !user.subscriptionStatus;

    const isLicenseActive = Boolean(user.licenseActive) && isSubscriptionValid;
    const effectiveTier = isLicenseActive ? user.tier || "free" : "free";

    const planLimits = getPlanConfig(effectiveTier).limits;
    const tokenAllowance = user.tokenQuota?.monthlyAllowance ?? planLimits.monthlyTokens;
    const usedTokens = user.tokenQuota?.usedTokens ?? 0;
    const remainingTokens = Math.max(0, tokenAllowance - usedTokens);

    const voiceAllowance = user.usageQuota?.totalSeconds ?? planLimits.monthlyVoiceMinutes * 60;
    const usedSeconds = user.usageQuota?.usedSeconds ?? 0;
    const remainingSeconds = Math.max(0, voiceAllowance - usedSeconds);

    return {
      tier: effectiveTier,
      licenseActive: isLicenseActive,
      canUseCloudAI: isLicenseActive && remainingTokens > 0,
      canUseCloudSpeech: isLicenseActive && remainingSeconds > 0 && planLimits.monthlyVoiceMinutes > 0,
      remainingTokens,
      remainingSeconds,
      maxDevices: planLimits.maxDevices,
      subscriptionStatus: subStatus,
    };
  }

  public async getDatabaseStatus() {
    const mongoHealth = await pingMongo();
    const leads = await this.getAllLeads();

    return {
      engine: mongoHealth.connected ? ("mongodb" as const) : ("in-memory" as const),
      connected: mongoHealth.connected,
      latencyMs: mongoHealth.latencyMs,
      error: mongoHealth.error,
      dbName: mongoHealth.dbName,
      counts: {
        leads: leads.length,
        users: this.inMemoryUsers.size,
      },
    };
  }

  public async resetInitialData(): Promise<void> {
    this.inMemoryUsers.clear();
    this.inMemoryLeads.clear();
    this.seedFallbackData();

    try {
      const usersCol = await getMongoCollection<User>("users");
      const leadsCol = await getMongoCollection<Lead>("leads");

      if (usersCol) {
        await usersCol.deleteMany({});
        await usersCol.insertMany(Array.from(this.inMemoryUsers.values()));
      }
      if (leadsCol) {
        await leadsCol.deleteMany({});
        await leadsCol.insertMany(Array.from(this.inMemoryLeads.values()));
      }
      console.log("[MongoDB] Collections 'users' and 'leads' successfully reset to initial seed.");
    } catch (err) {
      console.warn("[MongoDB] Reset failed:", err);
    }
  }

  public async getAppVersionConfig(): Promise<{
    latestVersion: string;
    minRequiredVersion: string;
    mandatory: boolean;
    downloadUrl: string;
    directExeUrl: string;
    webPortalUrl: string;
    releaseNotes: string;
    releaseDate: string;
  }> {
    try {
      const configCol = await getMongoCollection<any>("app_config");
      if (configCol) {
        const doc = await configCol.findOne({ key: "version_control" });
        if (doc) {
          return {
            latestVersion: doc.latestVersion || "1.0.0",
            minRequiredVersion: doc.minRequiredVersion || "1.0.0",
            mandatory: doc.mandatory !== false,
            downloadUrl: doc.downloadUrl || "https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/setup.exe",
            directExeUrl: doc.directExeUrl || "https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/VESPER-Setup-1.0.0.exe",
            webPortalUrl: doc.webPortalUrl || "https://vesperflow-ai.vercel.app/#download",
            releaseNotes: doc.releaseNotes || "VESPER v1.0 Production Release with ambient voice intelligence and MongoDB Atlas integration.",
            releaseDate: doc.releaseDate || "2026-10-12",
          };
        }
      }
    } catch (err) {
      console.warn("[MongoDB] getAppVersionConfig failed, returning environment defaults:", err);
    }

    return {
      latestVersion: process.env["APP_LATEST_VERSION"] || "1.0.0",
      minRequiredVersion: process.env["APP_MIN_VERSION"] || "1.0.0",
      mandatory: process.env["APP_UPDATE_MANDATORY"] !== "false",
      downloadUrl: "https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/setup.exe",
      directExeUrl: "https://github.com/Narayaaana11/vesper-release/releases/download/v1.0.0/VESPER-Setup-1.0.0.exe",
      webPortalUrl: "https://vesperflow-ai.vercel.app/#download",
      releaseNotes: "VESPER v1.0 Production Release with ambient voice intelligence and MongoDB Atlas integration.",
      releaseDate: "2026-10-12",
    };
  }

  public async setAppVersionConfig(payload: {
    latestVersion?: string;
    minRequiredVersion?: string;
    mandatory?: boolean;
    downloadUrl?: string;
    directExeUrl?: string;
    webPortalUrl?: string;
    releaseNotes?: string;
  }): Promise<any> {
    const current = await this.getAppVersionConfig();
    const updated = {
      key: "version_control",
      latestVersion: payload.latestVersion || current.latestVersion,
      minRequiredVersion: payload.minRequiredVersion || current.minRequiredVersion,
      mandatory: payload.mandatory !== undefined ? payload.mandatory : current.mandatory,
      downloadUrl: payload.downloadUrl || current.downloadUrl,
      directExeUrl: payload.directExeUrl || current.directExeUrl,
      webPortalUrl: payload.webPortalUrl || current.webPortalUrl,
      releaseNotes: payload.releaseNotes || current.releaseNotes,
      releaseDate: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      const configCol = await getMongoCollection<any>("app_config");
      if (configCol) {
        await configCol.updateOne(
          { key: "version_control" },
          { $set: updated },
          { upsert: true }
        );
      }
    } catch (err) {
      console.warn("[MongoDB] setAppVersionConfig Atlas write failed:", err);
    }

    return updated;
  }
}

export const db = new Database();
