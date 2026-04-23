import { auth, currentUser } from "@clerk/nextjs/server";
import { getOrCreateAppUserForClerk } from "@/lib/auth/ensure-user";
import { startOfCurrentUtcMonth } from "@/lib/ai/listing-quota";
import {
  countMockTrendingTodayUtc,
  getLatestMockTrendingProducts,
  getRollingMockTrendingProducts,
} from "@/lib/mocks/trending-dashboard";
import { normalizePlanId, PLANS } from "@/lib/plans";
import { prisma } from "@/lib/db/prisma";
import type { TrendingProductJson } from "@/types/trending";

export type DashboardOverviewData = {
  displayName: string;
  todayTrendingCount: number;
  listingThisMonth: number;
  monitorCount: number;
  planName: string;
  planId: string;
  latestTrending: TrendingProductJson[];
};

export async function getDashboardOverviewData(): Promise<DashboardOverviewData> {
  const clerk = await currentUser();
  const displayName =
    clerk?.firstName ||
    clerk?.username ||
    clerk?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "卖家";

  const rolling = getRollingMockTrendingProducts();
  const todayTrendingCount = countMockTrendingTodayUtc(rolling);
  const latestTrending = getLatestMockTrendingProducts(rolling, 5);

  const fallback: DashboardOverviewData = {
    displayName,
    todayTrendingCount,
    listingThisMonth: 0,
    monitorCount: 0,
    planName: PLANS.free.name,
    planId: "free",
    latestTrending,
  };

  const { userId } = auth();
  if (!userId || !process.env.DATABASE_URL) {
    return fallback;
  }

  try {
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
    const monthStart = startOfCurrentUtcMonth();
    const [listingThisMonth, monitorCount] = await Promise.all([
      prisma.listing.count({
        where: {
          userId: appUser.id,
          createdAt: { gte: monthStart },
        },
      }),
      prisma.competitorMonitor.count({
        where: { userId: appUser.id },
      }),
    ]);
    const planId = normalizePlanId(appUser.plan);
    return {
      displayName,
      todayTrendingCount,
      listingThisMonth,
      monitorCount,
      planName: PLANS[planId].name,
      planId,
      latestTrending,
    };
  } catch {
    return { ...fallback, displayName };
  }
}
