export type ProfitInputs = {
  salePrice: number;
  purchaseCost: number;
  shipping: number;
  commissionRate: number;
  fbaFees: number;
  otherFees: number;
};

export type ProfitMetrics = {
  /** 平台佣金（按售价 × 佣金率） */
  commission: number;
  /** 总成本（采购 + 头程 + FBA + 其他 + 佣金） */
  totalCosts: number;
  /** 净利润 */
  netProfit: number;
  /** 利润率 = 净利润 / 售价 */
  profitMarginPct: number;
  /** ROI = 净利润 /（采购 + 头程 + FBA + 其他） */
  roiPct: number;
  /** 盈亏平衡售价 = 固定成本 / (1 - 佣金率) */
  breakEvenPrice: number;
};

/**
 * 简化模型：售价扣除按比例的佣金后，再减去其余固定类成本得到净利润；
 * 盈亏平衡价为使净利润为零的售价（佣金随售价同比例变化）。
 */
export function calculateProfit(inputs: ProfitInputs): ProfitMetrics {
  const P = Math.max(0, inputs.salePrice);
  const C = Math.max(0, inputs.purchaseCost);
  const SH = Math.max(0, inputs.shipping);
  const F = Math.max(0, inputs.fbaFees);
  const O = Math.max(0, inputs.otherFees);
  const r = Math.min(0.99, Math.max(0, inputs.commissionRate));

  const commission = P * r;
  const fixed = C + SH + F + O;
  const totalCosts = fixed + commission;
  const netProfit = P - totalCosts;
  const profitMarginPct = P > 0 ? (netProfit / P) * 100 : 0;
  const invested = C + SH + F + O;
  const roiPct = invested > 0 ? (netProfit / invested) * 100 : 0;
  const denom = 1 - r;
  const breakEvenPrice = denom > 0.0001 ? fixed / denom : 0;

  return {
    commission,
    totalCosts,
    netProfit,
    profitMarginPct,
    roiPct,
    breakEvenPrice,
  };
}
