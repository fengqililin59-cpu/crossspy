import type { Metadata } from "next";
import { TrendingPageClient } from "@/components/trending/trending-page-client";

export const metadata: Metadata = {
  title: "爆品雷达",
  description: "多平台热销榜单、筛选与趋势评分。",
};

export default function TrendingPage() {
  return <TrendingPageClient />;
}
