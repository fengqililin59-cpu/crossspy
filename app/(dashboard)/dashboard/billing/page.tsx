import type { Metadata } from "next";
import { auth, currentUser } from "@clerk/nextjs/server";
import { BillingPageClient } from "@/components/billing/billing-page-client";
import { getOrCreateAppUserForClerk } from "@/lib/auth/ensure-user";

export const metadata: Metadata = {
  title: "订阅与账单",
  description: "查看套餐、升级订阅与管理 Stripe 结账。",
};

type Search = { [key: string]: string | string[] | undefined };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Search;
}) {
  const successRaw = searchParams.success;
  const showSuccess =
    successRaw === "true" ||
    (Array.isArray(successRaw) && successRaw[0] === "true");

  const { userId } = auth();
  if (!userId) {
    return <BillingPageClient currentPlanId="free" showSuccess={showSuccess} />;
  }

  let plan = "free";
  try {
    if (process.env.DATABASE_URL) {
      const clerk = await currentUser();
      const email =
        clerk?.primaryEmailAddress?.emailAddress ??
        `${userId.replace(/[^a-zA-Z0-9_-]/g, "_")}@clerk.crossspy.app`;
      const name =
        clerk?.fullName?.trim() ||
        clerk?.username?.trim() ||
        null;
      const appUser = await getOrCreateAppUserForClerk({
        clerkUserId: userId,
        email,
        name,
      });
      plan = appUser.plan;
    }
  } catch {
    plan = "free";
  }

  return <BillingPageClient currentPlanId={plan} showSuccess={showSuccess} />;
}
