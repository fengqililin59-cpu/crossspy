import { clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { isStripeCheckoutPlanId } from "@/lib/billing/stripe-checkout";
import { prisma } from "@/lib/db/prisma";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "STRIPE_WEBHOOK_SECRET 未配置" }, { status: 503 });
  }

  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "缺少 stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, secret);
  } catch (e) {
    const message = e instanceof Error ? e.message : "签名校验失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const clerkUserId =
      session.metadata?.clerkUserId ?? session.client_reference_id ?? undefined;
    const plan = session.metadata?.plan;

    if (!clerkUserId || !plan || !isStripeCheckoutPlanId(plan)) {
      return NextResponse.json({ received: true, skipped: true });
    }

    let periodEnd: Date;
    try {
      const subId = session.subscription;
      if (typeof subId === "string") {
        const sub = await getStripe().subscriptions.retrieve(subId);
        const cpe = (sub as unknown as { current_period_end?: number }).current_period_end;
        if (typeof cpe === "number") {
          periodEnd = new Date(cpe * 1000);
        } else {
          periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        }
      } else {
        periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      }
    } catch {
      periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    }

    if (process.env.DATABASE_URL) {
      try {
        const updated = await prisma.user.updateMany({
          where: { clerkUserId },
          data: {
            plan,
            planExpiresAt: periodEnd,
          },
        });

        if (updated.count === 0) {
          const email =
            session.customer_details?.email ??
            session.customer_email ??
            `${clerkUserId.replace(/[^a-zA-Z0-9_-]/g, "_")}@clerk.crossspy.app`;
          await prisma.user.create({
            data: {
              clerkUserId,
              email,
              plan,
              planExpiresAt: periodEnd,
            },
          });
        }
      } catch (e) {
        console.error(
          "[stripe webhook] prisma error",
          e instanceof Error ? e.message : "unknown",
        );
        return NextResponse.json({ error: "数据库更新失败" }, { status: 500 });
      }
    }

    try {
      const user = await clerkClient.users.getUser(clerkUserId);
      const prev = (user.publicMetadata ?? {}) as Record<string, unknown>;
      await clerkClient.users.updateUser(clerkUserId, {
        publicMetadata: {
          ...prev,
          plan,
          planExpiresAt: periodEnd.toISOString(),
        },
      });
    } catch (e) {
      console.error(
        "[stripe webhook] clerk metadata error",
        e instanceof Error ? e.message : "unknown",
      );
      return NextResponse.json({ error: "Clerk 元数据更新失败" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
