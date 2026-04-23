import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  isStripeCheckoutPlanId,
  planToUnitAmountUsd,
  STRIPE_CHECKOUT_PLANS,
} from "@/lib/billing/stripe-checkout";
import { getStripe } from "@/lib/stripe";

function appOrigin() {
  const base =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null);
  return (base ?? "http://localhost:3000").replace(/\/$/, "");
}

export async function POST(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe 未配置" }, { status: 503 });
  }

  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const url = new URL(req.url);
  let planRaw: string | undefined;
  try {
    const body = (await req.json()) as { plan?: string };
    planRaw = body.plan ?? url.searchParams.get("plan") ?? undefined;
  } catch {
    planRaw = url.searchParams.get("plan") ?? undefined;
  }

  if (!planRaw || !isStripeCheckoutPlanId(planRaw)) {
    return NextResponse.json(
      { error: "无效的套餐，仅支持 basic / pro / enterprise" },
      { status: 400 },
    );
  }

  const plan = planRaw;
  const clerk = await currentUser();
  const email =
    clerk?.primaryEmailAddress?.emailAddress ??
    `${userId.replace(/[^a-zA-Z0-9_-]/g, "_")}@clerk.crossspy.app`;

  const origin = appOrigin();
  const stripe = getStripe();
  const cfg = STRIPE_CHECKOUT_PLANS[plan];

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: email,
      client_reference_id: userId,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: planToUnitAmountUsd(plan),
            recurring: { interval: "month" },
            product_data: {
              name: cfg.name,
              metadata: { plan },
            },
          },
        },
      ],
      success_url: `${origin}/dashboard/billing?success=true`,
      cancel_url: `${origin}/dashboard/billing`,
      metadata: {
        clerkUserId: userId,
        plan,
      },
      subscription_data: {
        metadata: {
          clerkUserId: userId,
          plan,
        },
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: "未能创建结账链接" }, { status: 500 });
    }

    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error(
      "[stripe checkout]",
      e instanceof Error ? e.message : "unknown",
    );
    return NextResponse.json(
      { error: "创建结账会话失败，请稍后重试" },
      { status: 500 },
    );
  }
}
