import type { UserTier } from "./db";

export type SaaSPlanTier = "free" | "pro" | "enterprise";

export interface PlanLimits {
  maxDevices: number;
  monthlyVoiceMinutes: number; // Cloud speech allowance (Local speech is always unlimited at $0 cost)
  monthlyTokens: number;       // Cloud LLM tokens allowance
  localRAGDocs: number;
  prioritySupport: boolean;
}

export interface AuthoritativePlanConfig {
  id: SaaSPlanTier;
  name: string;
  badge?: string;
  priceMonthly: number;
  priceAnnualMonthly: number; // Effective monthly price when billed annually
  currency: string;
  priceIdEnvVar: string;
  defaultPriceId: string;
  description: string;
  popular?: boolean;
  limits: PlanLimits;
  localSpeechDescription: string;
  cloudSpeechDescription: string;
  features: string[];
}

export const AUTHORITATIVE_PLANS: Record<SaaSPlanTier, AuthoritativePlanConfig> = {
  free: {
    id: "free",
    name: "Free Starter",
    badge: "Local-First",
    priceMonthly: 0,
    priceAnnualMonthly: 0,
    currency: "USD",
    priceIdEnvVar: "",
    defaultPriceId: "",
    description: "Essential ambient voice dictation with local on-device inference for solo developers.",
    limits: {
      maxDevices: 1,
      monthlyVoiceMinutes: 0,       // 0 cloud voice minutes (100% local Whisper ONNX)
      monthlyTokens: 500000,        // 500k cloud tokens for Llama 3.1 8B grammar polish
      localRAGDocs: 50,
      prioritySupport: false,
    },
    localSpeechDescription: "Unlimited local on-device dictation (Whisper ONNX, 0 cloud cost)",
    cloudSpeechDescription: "Local Whisper ONNX only (no cloud speech allowance)",
    features: [
      "Unlimited local on-device dictation (Whisper ONNX)",
      "Zero cloud speech hours (100% private offline audio)",
      "500,000 monthly cloud AI tokens (Llama 3.1 8B)",
      "1 Windows workstation activation",
      "Silero Voice Activity Detection (VAD)",
      "Win32 zero-focus caret pasting",
      "Local vector context search (50 documents)",
    ],
  },
  pro: {
    id: "pro",
    name: "VESPER Pro",
    badge: "Most Popular",
    popular: true,
    priceMonthly: Number(process.env["STRIPE_PRO_PRICE_MONTHLY"]) || 29,
    priceAnnualMonthly: 24, // $290/yr
    currency: "USD",
    priceIdEnvVar: "STRIPE_PRO_PRICE_ID",
    defaultPriceId: "price_vesper_pro_monthly",
    description: "Unlimited local dictation plus 20 hours pooled cloud speech and reasoning acceleration.",
    limits: {
      maxDevices: 3,
      monthlyVoiceMinutes: 1200,    // 20 hours pooled cloud speech
      monthlyTokens: 5000000,       // 5,000,000 tokens for Llama 3.3 70B
      localRAGDocs: 100000,
      prioritySupport: true,
    },
    localSpeechDescription: "Unlimited local on-device dictation (Whisper ONNX, 0 cloud cost)",
    cloudSpeechDescription: "20 hours / mo pooled Cloud Voice (Groq Whisper Turbo)",
    features: [
      "Unlimited local on-device dictation (0 cloud cost)",
      "20 hours/mo pooled Cloud Voice (1,200 mins Groq Whisper Turbo)",
      "5,000,000 monthly cloud AI tokens (Llama 3.3 70B)",
      "Up to 3 Windows workstation activations",
      "In-place Selection Transformer (Edit Mode)",
      "Multi-utterance context chaining & memory",
      "Custom vocabulary & voice expansion snippets",
      "Priority API gateway routing & email support",
    ],
  },
  enterprise: {
    id: "enterprise",
    name: "VESPER Enterprise",
    badge: "Enterprise Ready",
    priceMonthly: Number(process.env["STRIPE_ENTERPRISE_PRICE_MONTHLY"]) || 199,
    priceAnnualMonthly: 165, // $1,980/yr
    currency: "USD",
    priceIdEnvVar: "STRIPE_ENTERPRISE_PRICE_ID",
    defaultPriceId: "price_vesper_enterprise_monthly",
    description: "Dedicated LPU clusters, 100 cloud speech hours, and fleet management for teams.",
    limits: {
      maxDevices: 999,              // Unlimited fleet seats
      monthlyVoiceMinutes: 6000,    // 100 hours pooled cloud speech
      monthlyTokens: 25000000,      // 25,000,000 tokens
      localRAGDocs: 1000000,
      prioritySupport: true,
    },
    localSpeechDescription: "Unlimited local on-device dictation (Whisper ONNX, 0 cloud cost)",
    cloudSpeechDescription: "100 hours / mo pooled Cloud Voice (6,000 mins Groq Whisper Turbo)",
    features: [
      "Unlimited local on-device dictation (0 cloud cost)",
      "100 hours/mo pooled Cloud Voice (6,000 mins Groq Whisper Turbo)",
      "25,000,000 monthly cloud AI tokens (Priority Llama 3.3 70B)",
      "Unlimited Windows workstation fleet activations",
      "Dedicated Enterprise Neural LPU pools",
      "Centralized team dictionary synchronization",
      "SOC2 Type II & HIPAA compliant zero-retention",
      "Dedicated account engineer & 99.9% uptime SLA",
    ],
  },
};

export function getPlanConfig(tier: SaaSPlanTier): AuthoritativePlanConfig {
  return AUTHORITATIVE_PLANS[tier] || AUTHORITATIVE_PLANS.free;
}

export function getPlanPriceId(tier: SaaSPlanTier): string {
  const plan = getPlanConfig(tier);
  if (!plan.priceIdEnvVar) return "";
  return process.env[plan.priceIdEnvVar] || plan.defaultPriceId;
}
