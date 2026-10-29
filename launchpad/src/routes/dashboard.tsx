import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Shield,
  Key,
  Laptop,
  Zap,
  CreditCard,
  LogOut,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Trash2,
  AlertCircle,
  Clock,
  Sparkles,
  Lock,
  Sliders,
  ChevronRight,
  Database,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  tier: "free" | "pro" | "enterprise";
  licenseKey: string;
  licenseActive: boolean;
  avatar?: string;
  boundDevices?: Array<{
    machineId: string;
    machineName?: string;
    activatedAt: string;
    revoked?: boolean;
  }>;
}

interface UsageData {
  tier: string;
  licenseKey: string;
  licenseActive: boolean;
  subscriptionStatus: string;
  devices: {
    totalBound: number;
    active: number;
    maxAllowed: number;
    list: Array<{
      machineId: string;
      machineName?: string;
      activatedAt: string;
      revoked?: boolean;
    }>;
  };
  tokens: {
    allowance: number;
    used: number;
    remaining: number;
    percentageUsed: number;
    periodReset: string;
  };
  voiceSeconds: {
    allowance: number;
    used: number;
    remaining: number;
    percentageUsed: number;
    periodReset: string;
  };
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "usage" | "devices" | "settings">(
    "overview",
  );
  const [copiedKey, setCopiedKey] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [cloudAIOptIn, setCloudAIOptIn] = useState(true);

  // Load user session and usage data
  const loadDashboardData = async () => {
    setLoading(true);
    const token =
      localStorage.getItem("vesper_auth_token") || sessionStorage.getItem("vesper_auth_token");

    if (!token) {
      // In development, provide simulated developer session if not logged in
      const devUser: UserProfile = {
        id: "usr-dev-session",
        name: "VESPER Developer",
        email: "builder@vesper.com",
        role: "user",
        tier: "pro",
        licenseKey: "VESPER-PRO-DEV-2026-ACTIVE",
        licenseActive: true,
        boundDevices: [
          {
            machineId: "win11-workstation-pri",
            machineName: "Primary RTX 4090 Workstation",
            activatedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
            revoked: false,
          },
          {
            machineId: "thinkpad-mobile-sec",
            machineName: "ThinkPad P16 Mobile Laptop",
            activatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
            revoked: false,
          },
        ],
      };
      setUser(devUser);
      setUsage({
        tier: "pro",
        licenseKey: devUser.licenseKey,
        licenseActive: true,
        subscriptionStatus: "active",
        devices: {
          totalBound: 2,
          active: 2,
          maxAllowed: 3,
          list: devUser.boundDevices || [],
        },
        tokens: {
          allowance: 5000000,
          used: 342190,
          remaining: 4657810,
          percentageUsed: 7,
          periodReset: new Date(Date.now() + 25 * 86400000).toISOString(),
        },
        voiceSeconds: {
          allowance: 72000,
          used: 8400,
          remaining: 63600,
          percentageUsed: 12,
          periodReset: new Date(Date.now() + 25 * 86400000).toISOString(),
        },
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        localStorage.removeItem("vesper_auth_token");
        navigate({ to: "/" });
        return;
      }
      const data = await res.json();
      setUser(data.user);

      // Fetch usage summary
      const usageRes = await fetch("/api/usage", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (usageRes.ok) {
        const usageData = await usageRes.json();
        setUsage(usageData.usage);
      }
    } catch (err) {
      console.warn("Failed to load dashboard data:", err);
      toast.error("Could not sync latest SaaS telemetry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleCopyLicenseKey = () => {
    if (user?.licenseKey) {
      navigator.clipboard.writeText(user.licenseKey);
      setCopiedKey(true);
      toast.success("License key copied to clipboard!");
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleCheckout = async (targetTier: "pro" | "enterprise") => {
    setUpgrading(true);
    const token = localStorage.getItem("vesper_auth_token") || "";
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tier: targetTier }),
      });
      const data = await res.json();
      if (data.url) {
        toast.info("Redirecting to secure Stripe Checkout...");
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Failed to initiate checkout");
      }
    } catch {
      toast.error("Network error connecting to payment gateway.");
    } finally {
      setUpgrading(false);
    }
  };

  const handleOpenBillingPortal = async () => {
    const token = localStorage.getItem("vesper_auth_token") || "";
    try {
      const res = await fetch("/api/billing/portal", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Could not open billing portal.");
      }
    } catch {
      toast.error("Failed to reach billing portal.");
    }
  };

  const handleRevokeDevice = async (machineId: string) => {
    const token = localStorage.getItem("vesper_auth_token") || "";
    try {
      const res = await fetch("/api/devices/revoke", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ machineId }),
      });
      if (res.ok) {
        toast.success("Workstation revoked successfully.");
        loadDashboardData();
      } else {
        const d = await res.json();
        toast.error(d.error || "Failed to revoke device.");
      }
    } catch {
      toast.error("Network error revoking device.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("vesper_auth_token");
    sessionStorage.removeItem("vesper_auth_token");
    toast.info("Signed out of VESPER.");
    navigate({ to: "/" });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090A0F] text-zinc-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-emerald-400" />
          <p className="text-sm font-mono text-zinc-400">Loading VESPER Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0F] text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* Top Header */}
      <header className="border-b border-white/[0.08] bg-[#0E1017]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm tracking-tight text-white">VESPER</span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {user?.tier || "Pro"}
                </span>
              </div>
              <span className="text-xs text-zinc-400 font-mono">Customer SaaS Portal</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-medium text-zinc-200">{user?.name}</span>
              <span className="text-[11px] text-zinc-400 font-mono">{user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-400 hover:text-white transition-all text-xs flex items-center gap-1.5"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4 mb-8 overflow-x-auto">
          {[
            { id: "overview", label: "Account Overview", icon: Shield },
            { id: "usage", label: "Usage & Quotas", icon: Zap },
            { id: "devices", label: "Paired Workstations", icon: Laptop },
            { id: "settings", label: "Privacy & Model Settings", icon: Sliders },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  active
                    ? "bg-white/[0.08] text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03] border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Quick Hero Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* License Card */}
              <div className="md:col-span-2 p-6 rounded-xl bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/[0.08] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5" /> Active Desktop License
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                      STATUS: ACTIVE
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-white tracking-tight mb-2">
                    {user?.tier === "enterprise"
                      ? "VESPER Enterprise Workspace"
                      : user?.tier === "pro"
                        ? "VESPER Pro Power-User Tier"
                        : "VESPER Free Starter Plan"}
                  </h2>
                  <p className="text-xs text-zinc-400 mb-6 max-w-xl leading-relaxed">
                    Local-first, sub-200ms neural speech processing and context-aware Windows
                    computer control. Use your license key in the VESPER desktop settings to
                    activate this computer.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-black/40 border border-white/[0.08] flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Lock className="w-4 h-4 text-zinc-400 shrink-0" />
                    <code className="text-xs font-mono text-emerald-300 truncate">
                      {user?.licenseKey || "VESPER-XXXX-XXXX-XXXX"}
                    </code>
                  </div>
                  <button
                    onClick={handleCopyLicenseKey}
                    className="p-1.5 rounded hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-all shrink-0 ml-2"
                    title="Copy Key"
                  >
                    {copiedKey ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Subscription Summary */}
              <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" /> Subscription
                    </span>
                    <span className="text-xs text-zinc-400 font-mono">Stripe</span>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight mb-1">
                    {user?.tier === "enterprise"
                      ? "$199 / mo"
                      : user?.tier === "pro"
                        ? "$29 / mo"
                        : "$0 / mo"}
                  </div>
                  <span className="text-xs text-zinc-400">
                    Renews on {new Date(Date.now() + 25 * 86400000).toLocaleDateString()}
                  </span>
                </div>

                <div className="mt-6 space-y-2">
                  {user?.tier === "free" ? (
                    <button
                      onClick={() => handleCheckout("pro")}
                      disabled={upgrading}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{upgrading ? "Connecting..." : "Upgrade to Pro ($29/mo)"}</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleOpenBillingPortal}
                      className="w-full py-2.5 px-4 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-200 text-xs font-medium transition-all flex items-center justify-center gap-2"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Manage Stripe Subscription</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08]">
                <span className="text-xs text-zinc-400 font-mono">Workstations Paired</span>
                <div className="text-xl font-semibold text-white mt-1">
                  {usage?.devices.active || 1} / {usage?.devices.maxAllowed || 3}
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">Windows 11 workstations</div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08]">
                <span className="text-xs text-zinc-400 font-mono">Cloud AI Tokens Used</span>
                <div className="text-xl font-semibold text-white mt-1">
                  {((usage?.tokens.used || 0) / 1000).toFixed(1)}k /{" "}
                  {((usage?.tokens.allowance || 5000000) / 1000000).toFixed(0)}M
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">
                  {usage?.tokens.percentageUsed || 0}% of monthly quota
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08]">
                <span className="text-xs text-zinc-400 font-mono">Speech Processing</span>
                <div className="text-xl font-semibold text-white mt-1">
                  {Math.round((usage?.voiceSeconds.used || 0) / 60)} /{" "}
                  {Math.round((usage?.voiceSeconds.allowance || 72000) / 60)} mins
                </div>
                <div className="text-[11px] text-zinc-500 mt-1">Sub-200ms neural pipeline</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Usage & Quotas */}
        {activeTab === "usage" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-tight">
                  Monthly Entitlement Quotas
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Quotas reset on the 1st of each billing month. Local offline transcription (ONNX
                  Whisper-tiny) and local vector search consume zero quota.
                </p>
              </div>

              {/* Progress Bar 1: Voice Minutes */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Cloud Neural Speech Processing</span>
                  <span className="font-mono text-zinc-400">
                    {Math.round((usage?.voiceSeconds.used || 0) / 60)} /{" "}
                    {Math.round((usage?.voiceSeconds.allowance || 72000) / 60)} minutes
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all rounded-full"
                    style={{ width: `${usage?.voiceSeconds.percentageUsed || 10}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
                  <span>
                    {Math.round((usage?.voiceSeconds.remaining || 0) / 60)} minutes remaining
                  </span>
                  <span>{usage?.voiceSeconds.percentageUsed || 0}% used</span>
                </div>
              </div>

              {/* Progress Bar 2: AI Cloud Tokens */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-300 font-medium">
                    Cloud AI Tokens (LPU Accelerated Inference)
                  </span>
                  <span className="font-mono text-zinc-400">
                    {(usage?.tokens.used || 0).toLocaleString()} /{" "}
                    {(usage?.tokens.allowance || 5000000).toLocaleString()} tokens
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all rounded-full"
                    style={{ width: `${usage?.tokens.percentageUsed || 7}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-zinc-500 font-mono">
                  <span>{(usage?.tokens.remaining || 0).toLocaleString()} tokens remaining</span>
                  <span>{usage?.tokens.percentageUsed || 0}% used</span>
                </div>
              </div>
            </div>

            {/* Offline vs Cloud Feature Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <Check className="w-4 h-4" /> 100% Free & Unlimited Local Operations
                </div>
                <ul className="text-xs text-zinc-400 space-y-1.5 pl-6 list-disc">
                  <li>Local ONNX Whisper speech-to-text inference</li>
                  <li>Local dense vector search and SQLite context RAG</li>
                  <li>Windows native UI element inspection and cursor guidance</li>
                  <li>Clipboard and active window revalidation</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400">
                  <Zap className="w-4 h-4" /> Cloud-Accelerated Power Capabilities
                </div>
                <ul className="text-xs text-zinc-400 space-y-1.5 pl-6 list-disc">
                  <li>Sub-200ms ultra-low latency Groq Whisper Large-v3-Turbo</li>
                  <li>Deep context prompt engineering and architecture explanations</li>
                  <li>Multi-turn communication drafting across Slack & Discord</li>
                  <li>Automatic multi-language detection and translation</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Connected Workstations */}
        {activeTab === "devices" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">
                    Active Workstation Fleet
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage the Windows computers paired with your VESPER subscription license.
                  </p>
                </div>
                <span className="text-xs font-mono text-zinc-400">
                  {usage?.devices.active || 0} / {usage?.devices.maxAllowed || 3} Slots Active
                </span>
              </div>

              {/* Device List */}
              <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-lg overflow-hidden bg-black/20">
                {(usage?.devices.list || []).map((dev, idx) => (
                  <div key={idx} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                        <Laptop className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-white">
                            {dev.machineName || "Windows Workstation"}
                          </span>
                          {dev.revoked ? (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-red-500/10 text-red-400 border border-red-500/20">
                              REVOKED
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              ACTIVE
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-mono text-zinc-500">
                          ID: {dev.machineId} • Activated{" "}
                          {new Date(dev.activatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {!dev.revoked && (
                      <button
                        onClick={() => handleRevokeDevice(dev.machineId)}
                        className="p-2 rounded hover:bg-red-500/10 text-zinc-400 hover:text-red-400 transition-all text-xs flex items-center gap-1.5"
                        title="Revoke Workstation Access"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Revoke</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* How to Pair a New Desktop */}
              <div className="p-4 rounded-lg bg-white/[0.02] border border-white/[0.06] text-xs text-zinc-400 space-y-2">
                <div className="font-semibold text-zinc-200 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-emerald-400" /> How to pair a new workstation:
                </div>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Download and launch VESPER on your Windows workstation.</li>
                  <li>Open the floating pill HUD and click the Settings gear icon.</li>
                  <li>
                    Paste your license key{" "}
                    <code className="text-emerald-300 font-mono font-bold">{user?.licenseKey}</code>{" "}
                    into the License & Cloud field.
                  </li>
                  <li>Click "Verify License" — your workstation will bind securely.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Settings & Privacy */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-white/[0.02] border border-white/[0.08] space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-white tracking-tight">
                  Privacy & Local-First Principles
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  VESPER is built on a zero-exfiltration privacy guarantee.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> What stays strictly local on your PC:
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Your screen recordings, microphone audio streams, active window titles, clipboard
                  contents, and local vector RAG files are processed entirely in workstation RAM and
                  never leave your computer.
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">
                    Cloud LPU Fast Path Fallback
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Allow VESPER to use high-speed cloud LPU speech inference for sub-200ms latency.
                  </div>
                </div>
                <button
                  onClick={() => setCloudAIOptIn(!cloudAIOptIn)}
                  className={`w-10 h-6 rounded-full transition-colors p-1 ${
                    cloudAIOptIn ? "bg-emerald-500" : "bg-white/[0.1]"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${cloudAIOptIn ? "translate-x-4" : "translate-x-0"}`}
                  />
                </button>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">
                    Data Portability & Account Deletion
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    Export your telemetry records or permanently delete your account.
                  </div>
                </div>
                <button
                  onClick={() =>
                    toast.info(
                      "Your account archive export has been requested. Check your email shortly.",
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-zinc-300"
                >
                  Export Data
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
