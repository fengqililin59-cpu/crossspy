/** Stripe 订阅标价（美元/月，与 PRD 人民币档位对应的市场价） */
export const STRIPE_CHECKOUT_PLANS = {
  basic: { usd: 14, name: "CrossSpy 基础版" },
  pro: { usd: 42, name: "CrossSpy 专业版" },
  enterprise: { usd: 139, name: "CrossSpy 企业版" },
} as const;

export type StripeCheckoutPlanId = keyof typeof STRIPE_CHECKOUT_PLANS;

export function isStripeCheckoutPlanId(v: string): v is StripeCheckoutPlanId {
  return v === "basic" || v === "pro" || v === "enterprise";
}

export function planToUnitAmountUsd(plan: StripeCheckoutPlanId): number {
  return Math.round(STRIPE_CHECKOUT_PLANS[plan].usd * 100);
}
