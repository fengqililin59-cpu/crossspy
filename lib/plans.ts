/**
 * 订阅计划（PRD 4.5）
 * price 单位：元/月；-1 表示不限
 */
export const PLAN_IDS = ["free", "basic", "pro", "enterprise"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export type PlanLimits = {
  dailyTrendingViews: number;
  listingGenerations: number;
  competitorMonitors: number;
  savedProducts: number;
};

export type PlanDefinition = {
  id: PlanId;
  name: string;
  price: number;
  limits: PlanLimits;
};

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "免费版",
    price: 0,
    limits: {
      dailyTrendingViews: 20,
      listingGenerations: 5,
      competitorMonitors: 2,
      savedProducts: 10,
    },
  },
  basic: {
    id: "basic",
    name: "基础版",
    price: 99,
    limits: {
      dailyTrendingViews: 200,
      listingGenerations: 50,
      competitorMonitors: 20,
      savedProducts: 200,
    },
  },
  pro: {
    id: "pro",
    name: "专业版",
    price: 299,
    limits: {
      dailyTrendingViews: -1,
      listingGenerations: 500,
      competitorMonitors: 100,
      savedProducts: -1,
    },
  },
  enterprise: {
    id: "enterprise",
    name: "企业版",
    price: 999,
    limits: {
      dailyTrendingViews: -1,
      listingGenerations: -1,
      competitorMonitors: -1,
      savedProducts: -1,
    },
  },
};

const PLAN_ORDER: PlanId[] = ["free", "basic", "pro", "enterprise"];

export function normalizePlanId(raw: string | null | undefined): PlanId {
  if (raw && PLAN_IDS.includes(raw as PlanId)) return raw as PlanId;
  return "free";
}

export function planRank(id: PlanId): number {
  return PLAN_ORDER.indexOf(id);
}

/** 当前套餐是否低于目标套餐（用于展示「升级」） */
export function canUpgradeTo(current: PlanId, target: PlanId): boolean {
  return planRank(target) > planRank(current);
}

export function formatLimit(value: number, suffix = ""): string {
  if (value === -1) return "不限";
  return `${value.toLocaleString("zh-CN")}${suffix}`;
}
