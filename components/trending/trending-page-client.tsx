"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { TrendingProductJson, TrendingProductsResponse, TrendingSortKey } from "@/types/trending";
import { getTrendingCategoryOptions } from "@/lib/mocks/trending-products";
import { TrendingProductCard } from "./trending-product-card";
import { cn } from "@/lib/utils";

const PLATFORM_OPTIONS = [
  { value: "all", label: "全部平台" },
  { value: "amazon", label: "Amazon" },
  { value: "aliexpress", label: "速卖通" },
  { value: "tiktok", label: "TikTok Shop" },
] as const;

const SORT_OPTIONS: { value: TrendingSortKey; label: string }[] = [
  { value: "trend_score", label: "趋势分" },
  { value: "monthly_sales", label: "月销量" },
  { value: "rating", label: "评分" },
  { value: "price", label: "价格" },
];

const selectClass =
  "flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function TrendingPageClient() {
  const [platform, setPlatform] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<TrendingSortKey>("trend_score");
  const [data, setData] = useState<TrendingProductJson[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categoryOptions = useMemo(
    () => getTrendingCategoryOptions(platform === "all" ? null : platform),
    [platform],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (platform !== "all") params.set("platform", platform);
    if (category !== "all") params.set("category", category);
    params.set("sortBy", sortBy);
    params.set("page", "1");
    params.set("limit", "20");

    try {
      const res = await fetch(`/api/products/trending?${params.toString()}`);
      if (!res.ok) {
        throw new Error(`请求失败 (${res.status})`);
      }
      const json = (await res.json()) as TrendingProductsResponse;
      setData(json.products);
      setTotal(json.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "加载失败");
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [platform, category, sortBy]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (category !== "all" && !categoryOptions.includes(category)) {
      setCategory("all");
    }
  }, [platform, category, categoryOptions]);

  return (
    <div className="p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">爆品雷达</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          当前为 Mock 数据，结构与 Product 表一致；筛选与排序由接口计算。
        </p>
      </header>

      <section
        aria-label="筛选"
        className="mb-8 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="grid flex-1 gap-4 sm:grid-cols-3 sm:gap-6">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">平台</span>
            <select
              className={selectClass}
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              {PLATFORM_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">类目</span>
            <select
              className={selectClass}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">全部类目</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">排序方式</span>
            <select
              className={selectClass}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TrendingSortKey)}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-xs text-muted-foreground sm:ml-auto sm:self-center">
          共 <span className="font-medium text-foreground">{total}</span> 条
        </p>
      </section>

      {error ? (
        <div
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div
        className={cn(
          "grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
          loading && "opacity-60",
        )}
      >
        {loading && data.length === 0
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[420px] animate-pulse rounded-xl border border-border bg-muted"
              />
            ))
          : data.map((p) => <TrendingProductCard key={p.id} product={p} />)}
      </div>

      {!loading && data.length === 0 && !error ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          没有符合条件的商品，请调整筛选。
        </p>
      ) : null}
    </div>
  );
}
