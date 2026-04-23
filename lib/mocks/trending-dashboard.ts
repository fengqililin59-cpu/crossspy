import type { TrendingProductJson } from "@/types/trending";
import { MOCK_TRENDING_PRODUCTS } from "@/lib/mocks/trending-products";

function utcYmd(d: Date) {
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
}

/** 将 Mock 数据的 scrapedAt 滚动到「当前时间」附近，便于概览页「今日」统计与列表展示 */
export function getRollingMockTrendingProducts(): TrendingProductJson[] {
  const now = Date.now();
  return MOCK_TRENDING_PRODUCTS.map((p, i) => ({
    ...p,
    scrapedAt: new Date(now - i * 20 * 60 * 1000).toISOString(),
  }));
}

export function countMockTrendingTodayUtc(products: TrendingProductJson[]): number {
  const today = utcYmd(new Date());
  return products.filter((p) => utcYmd(new Date(p.scrapedAt)) === today).length;
}

export function getLatestMockTrendingProducts(
  products: TrendingProductJson[],
  n: number,
): TrendingProductJson[] {
  return [...products]
    .sort((a, b) => new Date(b.scrapedAt).getTime() - new Date(a.scrapedAt).getTime())
    .slice(0, n);
}
