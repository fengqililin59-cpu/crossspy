"use client";

import Image from "next/image";
import { Heart } from "lucide-react";
import { useState } from "react";
import type { TrendingProductJson } from "@/types/trending";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TrendScoreBar } from "./trend-score-bar";

const PLATFORM_LABEL: Record<string, string> = {
  amazon: "Amazon",
  aliexpress: "速卖通",
  tiktok: "TikTok",
};

function formatPrice(p: TrendingProductJson) {
  if (p.price == null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: p.currency || "USD",
  }).format(p.price);
}

export function TrendingProductCard({
  product,
}: {
  product: TrendingProductJson;
}) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="relative aspect-square w-full bg-muted">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : null}
        <span className="absolute left-2 top-2 rounded-md bg-background/90 px-2 py-0.5 text-xs font-medium shadow-sm">
          {PLATFORM_LABEL[product.platform] ?? product.platform}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
            {product.title}
          </h3>
          {product.titleZh ? (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {product.titleZh}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-baseline gap-2 text-sm">
          <span className="text-lg font-semibold">{formatPrice(product)}</span>
          <span className="text-muted-foreground">
            月销约{" "}
            <span className="font-medium text-foreground">
              {product.monthlySales?.toLocaleString("zh-CN") ?? "—"}
            </span>
          </span>
        </div>
        <TrendScoreBar value={product.trendScore} />
        <Button
          type="button"
          variant={saved ? "secondary" : "outline"}
          size="sm"
          className="mt-auto w-full gap-2"
          onClick={() => setSaved((s) => !s)}
        >
          <Heart
            className={cn("size-4", saved && "fill-current text-red-500")}
            aria-hidden
          />
          {saved ? "已收藏" : "收藏"}
        </Button>
      </div>
    </article>
  );
}
