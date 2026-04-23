import Stripe from "stripe";

let stripe: Stripe | null = null;

/**
 * 服务端 Stripe SDK（Checkout、Webhook 等）。
 * 依赖环境变量 `STRIPE_SECRET_KEY`。
 */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  if (!stripe) {
    stripe = new Stripe(key, { typescript: true });
  }
  return stripe;
}
