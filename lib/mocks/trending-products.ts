import type { TrendingProductJson, TrendingSortKey } from "@/types/trending";

const PLATFORMS = ["amazon", "aliexpress", "tiktok"] as const;
const CATEGORIES = ["家居厨房", "电子数码", "美妆个护", "运动户外", "母婴玩具"];

const TITLE_PAIRS: { en: string; zh: string }[] = [
  { en: "Stainless Steel French Press Coffee Maker", zh: "不锈钢法压壶咖啡壶" },
  { en: "Portable LED Camping Lantern USB-C", zh: "USB-C 充电露营灯" },
  { en: "Wireless Earbuds ANC 40h Playtime", zh: "主动降噪无线耳机 40h 续航" },
  { en: "Yoga Mat Non-Slip TPE 10mm", zh: "TPE 防滑瑜伽垫 10mm" },
  { en: "Mini Projector 1080P Home Theater", zh: "家用 1080P 迷你投影仪" },
  { en: "Ceramic Nonstick Frying Pan 28cm", zh: "陶瓷不粘平底锅 28cm" },
  { en: "Smart Watch Fitness Tracker SpO2", zh: "运动手表 血氧监测" },
  { en: "Pet Water Fountain 2.5L Silent Pump", zh: "宠物饮水机 静音水泵 2.5L" },
  { en: "USB-C Hub 7-in-1 HDMI 4K", zh: "七合一 USB-C 扩展坞 4K HDMI" },
  { en: "Travel Neck Pillow Memory Foam", zh: "记忆棉旅行颈枕" },
  { en: "Electric Kettle Glass 1.7L", zh: "玻璃电热水壶 1.7L" },
  { en: "Resistance Bands Set 5 Levels", zh: "弹力带套装 5 档阻力" },
  { en: "Facial Cleansing Brush Waterproof", zh: "防水洁面仪" },
  { en: "Kids STEM Building Blocks 300pcs", zh: "儿童 STEM 积木 300 粒" },
  { en: "Air Fryer 5.8QT Digital Touchscreen", zh: "空气炸锅 5.8QT 触屏" },
  { en: "Mechanical Keyboard 75% Hot-swap", zh: "热插拔 75% 机械键盘" },
  { en: "Insulated Water Bottle 32oz", zh: "双层保温水杯 32oz" },
  { en: "Cordless Vacuum Stick 25kPa", zh: "无线手持吸尘器 25kPa" },
  { en: "Bamboo Cutting Board Set 3 Pack", zh: "竹制砧板三件套" },
  { en: "Ring Light 12\" with Tripod Phone Holder", zh: "12 寸补光灯 + 手机支架" },
];

function iso(d: Date) {
  return d.toISOString();
}

const baseDate = new Date("2026-04-20T08:00:00.000Z");

export const MOCK_TRENDING_PRODUCTS: TrendingProductJson[] = TITLE_PAIRS.map((pair, i) => {
  const platform = PLATFORMS[i % PLATFORMS.length];
  const category = CATEGORIES[i % CATEGORIES.length];
  const id = `00000000-0000-4000-8000-${(0x100000000000 + i).toString(16)}`;
  const trendScore = 35 + ((i * 17) % 66);
  const monthlySales = 800 + i * 420;
  const price = Number((12.99 + i * 3.7).toFixed(2));
  const rating = Number((3.8 + (i % 15) * 0.1).toFixed(1));
  const scraped = new Date(baseDate.getTime() + i * 3600_000);

  return {
    id,
    platform,
    asin: platform === "amazon" ? `B0${String(i).padStart(8, "0").slice(0, 8).toUpperCase()}` : null,
    title: pair.en,
    titleZh: pair.zh,
    price,
    currency: platform === "aliexpress" ? "USD" : "USD",
    salesRank: 500 + i * 73,
    monthlySales,
    rating,
    reviewCount: 120 + i * 89,
    category,
    imageUrl: `https://picsum.photos/seed/crossspy-${i}/480/480`,
    productUrl: `https://example.com/p/${id}`,
    trendScore,
    competitionScore: 20 + ((i * 11) % 75),
    profitScore: 30 + ((i * 9) % 65),
    tags: [category, platform, i % 2 === 0 ? "新品" : "热销"],
    scrapedAt: iso(scraped),
    createdAt: iso(scraped),
  };
});

export function filterAndSortTrendingProducts(
  items: TrendingProductJson[],
  opts: {
    platform?: string | null;
    category?: string | null;
    sortBy?: TrendingSortKey | null;
  },
): TrendingProductJson[] {
  let list = [...items];

  if (opts.platform && opts.platform !== "all") {
    list = list.filter((p) => p.platform === opts.platform);
  }

  if (opts.category && opts.category !== "all") {
    list = list.filter((p) => p.category === opts.category);
  }

  const sortBy = opts.sortBy ?? "trend_score";
  list.sort((a, b) => {
    switch (sortBy) {
      case "monthly_sales":
        return (b.monthlySales ?? 0) - (a.monthlySales ?? 0);
      case "rating":
        return (b.rating ?? 0) - (a.rating ?? 0);
      case "price":
        return (a.price ?? 0) - (b.price ?? 0);
      case "trend_score":
      default:
        return (b.trendScore ?? 0) - (a.trendScore ?? 0);
    }
  });

  return list;
}

export function getTrendingCategoryOptions(platform: string | null): string[] {
  const cats = new Set<string>();
  const source =
    platform && platform !== "all"
      ? MOCK_TRENDING_PRODUCTS.filter((p) => p.platform === platform)
      : MOCK_TRENDING_PRODUCTS;
  for (const p of source) {
    if (p.category) cats.add(p.category);
  }
  return Array.from(cats).sort();
}
