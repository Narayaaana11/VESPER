import Stripe from "stripe";
import {
  AUTHORITATIVE_PLANS,
  getPlanConfig,
  getPlanPriceId,
  type SaaSPlanTier,
  type AuthoritativePlanConfig as PlanConfig,
} from "./plans";

export type { SaaSPlanTier, PlanConfig };
export const SAAS_PLANS: Record<SaaSPlanTier, PlanConfig> = AUTHORITATIVE_PLANS;

class StripeService {
  private stripeClient: Stripe | null = null;
  private secretKey: string;
  private webhookSecret: string;

  constructor() {
    this.secretKey = process.env["STRIPE_SECRET_KEY"] || "";
    this.webhookSecret = process.env["STRIPE_WEBHOOK_SECRET"] || "";
    if (this.secretKey) {
      try {
        this.stripeClient = new Stripe(this.secretKey, {
          apiVersion: "2025-02-24.acacia" as any,
          typescript: true,
        });
      } catch (err) {
        console.warn("[StripeService] Initialization warning:", err);
      }
    }
  }

  public isConfigured(): boolean {
    return Boolean(this.stripeClient && this.secretKey);
  }

  public getPlan(tier: SaaSPlanTier): PlanConfig {
    return SAAS_PLANS[tier] || SAAS_PLANS.free;
  }

  public getAllPlans(): PlanConfig[] {
    return Object.values(SAAS_PLANS);
  }

  /**
   * Creates an official Stripe Checkout Session for subscription purchase.
   */
  public async createCheckoutSession(params: {
    userId: string;
    email: string;
    tier: "pro" | "enterprise";
    origin: string;
    existingCustomerId?: string | undefined;
  }): Promise<{ url: string; sessionId: string; mode: "live" | "simulated" }> {
    const plan = this.getPlan(params.tier);

    // If Stripe is not configured with live secret
    if (!this.stripeClient || !this.secretKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          "FATAL: STRIPE_SECRET_KEY is required in production environment. Live card checkout cannot proceed.",
        );
      }
      // Safe development/test adapter session
      const testSessionId = `cs_test_${params.tier}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      const fallbackUrl = `${params.origin}/dashboard?checkout_session=${testSessionId}&tier=${params.tier}&test_mode=true`;
      return {
        url: fallbackUrl,
        sessionId: testSessionId,
        mode: "simulated",
      };
    }

    try {
      const session = await this.stripeClient.checkout.sessions.create({
        mode: "subscription",
        customer: params.existingCustomerId || undefined,
        customer_email: params.existingCustomerId ? undefined : params.email,
        client_reference_id: params.userId,
        line_items: [
          {
            price_data: {
              currency: plan.currency.toLowerCase(),
              product_data: {
                name: `VESPER ${plan.name}`,
                description: `VESPER Desktop AI Assistant - ${plan.name} Monthly Subscription`,
              },
              unit_amount: plan.priceMonthly * 100, // in cents
              recurring: {
                interval: "month",
              },
            },
            quantity: 1,
          },
        ],
        metadata: {
          userId: params.userId,
          tier: params.tier,
          product: "vesper-desktop-ai",
        },
        success_url: `${params.origin}/dashboard?upgraded=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${params.origin}/dashboard?canceled=true`,
      });

      return {
        url: session.url || `${params.origin}/dashboard`,
        sessionId: session.id,
        mode: "live",
      };
    } catch (err) {
      console.error("[StripeService] Checkout session creation error:", err);
      throw new Error(
        `Failed to create Stripe checkout session: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  /**
   * Generates a Stripe Customer Billing Portal session for managing payments and subscriptions.
   */
  public async createPortalSession(params: {
    customerId: string;
    returnUrl: string;
  }): Promise<{ url: string; mode: "live" | "simulated" }> {
    if (!this.stripeClient || !this.secretKey) {
      if (process.env.NODE_ENV === "production") {
        throw new Error(
          "FATAL: STRIPE_SECRET_KEY is required in production environment to generate Customer Portal.",
        );
      }
      return {
        url: `${params.returnUrl}?portal_simulated=true`,
        mode: "simulated",
      };
    }

    try {
      const portal = await this.stripeClient.billingPortal.sessions.create({
        customer: params.customerId,
        return_url: params.returnUrl,
      });

      return {
        url: portal.url,
        mode: "live",
      };
    } catch (err) {
      console.error("[StripeService] Customer portal error:", err);
      throw new Error(
        `Failed to generate Stripe Customer Portal: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  /**
   * Verifies an incoming webhook signature using the configured STRIPE_WEBHOOK_SECRET.
   */
  public verifyWebhookEvent(rawPayload: string | Buffer, signatureHeader: string): Stripe.Event {
    if (!this.stripeClient) {
      throw new Error("Stripe is not configured on this server.");
    }
    if (!this.webhookSecret) {
      throw new Error("STRIPE_WEBHOOK_SECRET is required to verify incoming webhook signatures.");
    }

    return this.stripeClient.webhooks.constructEvent(
      rawPayload,
      signatureHeader,
      this.webhookSecret,
    );
  }
}

export const stripeService = new StripeService();
