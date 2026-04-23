import { prisma } from "@/lib/db/prisma";
import { PLANS, normalizePlanId, type PlanId } from "@/lib/plans";

export function startOfCurrentUtcMonth(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
}

export async function countUserListingsThisMonth(userId: string) {
  const from = startOfCurrentUtcMonth();
  return prisma.listing.count({
    where: {
      userId,
      createdAt: { gte: from },
    },
  });
}

export function getListingGenerationLimit(planRaw: string | null | undefined): number {
  const plan = normalizePlanId(planRaw);
  return PLANS[plan].limits.listingGenerations;
}

export function isListingQuotaExceeded(used: number, limit: number): boolean {
  if (limit === -1) return false;
  return used >= limit;
}

export function quotaErrorMessage(plan: PlanId, limit: number, used: number) {
  return `本月 AI Listing 生成次数已用完（${plan === "free" ? "免费版" : "当前套餐"}：${limit} 次/月，已用 ${used} 次）。请升级套餐后继续。`;
}
