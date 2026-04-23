/**
 * 与 Prisma `Product` 模型一致的 JSON 形态（Decimal → number，日期 → ISO 字符串）
 */
export type TrendingProductJson = {
  id: string;
  platform: string;
  asin: string | null;
  title: string;
  titleZh: string | null;
  price: number | null;
  currency: string;
  salesRank: number | null;
  monthlySales: number | null;
  rating: number | null;
  reviewCount: number | null;
  category: string | null;
  imageUrl: string | null;
  productUrl: string | null;
  trendScore: number | null;
  competitionScore: number | null;
  profitScore: number | null;
  tags: string[];
  scrapedAt: string;
  createdAt: string;
};

export type TrendingSortKey = "trend_score" | "monthly_sales" | "rating" | "price";

export type TrendingProductsResponse = {
  products: TrendingProductJson[];
  total: number;
  page: number;
  hasMore: boolean;
};
