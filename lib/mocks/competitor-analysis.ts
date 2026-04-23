export type CompetitorProductMock = {
  title: string;
  imageUrl: string;
  price: number;
  currency: string;
  rating: number;
  reviewCount: number;
};

export type SeoKeywordMock = {
  keyword: string;
  volume: number;
};

export const MOCK_COMPETITOR_PRODUCT: CompetitorProductMock = {
  title: "Wireless Bluetooth Earbuds with Active Noise Cancelling",
  imageUrl: "https://picsum.photos/seed/competitor-main/400/400",
  price: 49.99,
  currency: "USD",
  rating: 4.3,
  reviewCount: 12847,
};

export const MOCK_NEGATIVE_KEYWORDS = [
  "battery life",
  "poor packaging",
  "connection drops",
  "uncomfortable fit",
  "charging case",
  "latency issues",
  "not waterproof",
  "customer support",
] as const;

export const MOCK_SEO_KEYWORDS: SeoKeywordMock[] = [
  { keyword: "wireless earbuds anc", volume: 18200 },
  { keyword: "bluetooth 5.3 earbuds", volume: 12400 },
  { keyword: "noise cancelling in ear", volume: 9800 },
  { keyword: "sport earbuds sweatproof", volume: 7600 },
  { keyword: "usb c charging case", volume: 5400 },
  { keyword: "low latency gaming earbuds", volume: 4200 },
  { keyword: "earbuds for small ears", volume: 3900 },
  { keyword: "multipoint bluetooth earbuds", volume: 3100 },
  { keyword: "transparency mode earbuds", volume: 2800 },
  { keyword: "earbuds under 50", volume: 2600 },
];

export function buildMockPriceSeries(days = 30) {
  const base = 52 + Math.random() * 4;
  const out: { day: string; price: number }[] = [];
  for (let i = 0; i < days; i++) {
    const drift = (Math.random() - 0.48) * 1.8;
    const wave = Math.sin(i / 4) * 2.2;
    const price = Math.max(38, Math.round((base + drift + wave + i * 0.05) * 100) / 100);
    out.push({
      day: `D${i + 1}`,
      price,
    });
  }
  return out;
}

export type MonitoredItemMock = {
  id: string;
  name: string;
  currentPrice: number;
  joinedPrice: number;
  currency: string;
};

export const MOCK_MONITORED: MonitoredItemMock[] = [
  {
    id: "1",
    name: "Stainless Steel French Press 34oz",
    currentPrice: 36.9,
    joinedPrice: 42.5,
    currency: "USD",
  },
  {
    id: "2",
    name: "LED Desk Lamp with Wireless Charger",
    currentPrice: 59.0,
    joinedPrice: 54.99,
    currency: "USD",
  },
  {
    id: "3",
    name: "Portable Air Compressor Tire Inflator",
    currentPrice: 79.2,
    joinedPrice: 79.2,
    currency: "USD",
  },
];
