import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const short = params.id.length > 12 ? `${params.id.slice(0, 12)}…` : params.id;
  return {
    title: `商品 ${short}`,
    description: "爆品详情与扩展分析（占位页）。",
  };
}

export default function TrendingProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <PagePlaceholder
      title={`商品详情 · ${params.id}`}
      description="侧滑详情、价格走势等将在此页扩展。"
    />
  );
}
