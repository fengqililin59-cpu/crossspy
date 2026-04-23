import type { Metadata } from "next";
import { CompetitorPageClient } from "@/components/competitor/competitor-page-client";

export const metadata: Metadata = {
  title: "竞品分析",
  description: "竞品链接分析、差评关键词与监控列表。",
};

export default function CompetitorPage() {
  return <CompetitorPageClient />;
}
