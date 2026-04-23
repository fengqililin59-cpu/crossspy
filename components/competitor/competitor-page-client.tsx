"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  MOCK_COMPETITOR_PRODUCT,
  MOCK_MONITORED,
  MOCK_NEGATIVE_KEYWORDS,
  MOCK_SEO_KEYWORDS,
  buildMockPriceSeries,
} from "@/lib/mocks/competitor-analysis";

function pctChange(current: number, joined: number) {
  if (!joined) return 0;
  return ((current - joined) / joined) * 100;
}

export function CompetitorPageClient() {
  const [query, setQuery] = useState("");
  const [analyzed, setAnalyzed] = useState(false);
  const [priceSeries, setPriceSeries] = useState<{ day: string; price: number }[]>([]);

  const onAnalyze = () => {
    if (!query.trim()) return;
    setAnalyzed(true);
    setPriceSeries(buildMockPriceSeries(30));
  };

  const chartData = useMemo(
    () => priceSeries.map((d, i) => ({ ...d, label: i % 5 === 0 ? d.day : "" })),
    [priceSeries],
  );

  return (
    <div className="p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">竞品分析</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          当前为 Mock 分析结果；支持粘贴商品链接或 ASIN 后查看示例布局。
        </p>
      </header>

      <section
        aria-label="搜索"
        className="mb-8 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
      >
        <input
          className="min-h-10 flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder="粘贴 Amazon / 速卖通 商品链接，或输入 ASIN（如 B0XXXXXXX）"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button type="button" className="shrink-0 gap-2 sm:w-32" onClick={onAnalyze}>
          <Search className="size-4" />
          分析
        </Button>
      </section>

      {!analyzed ? (
        <p className="rounded-lg border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
          输入链接或 ASIN 后点击「分析」查看模拟结果。
        </p>
      ) : (
        <div className="space-y-10">
          <section aria-label="商品概览">
            <h2 className="mb-3 text-sm font-semibold">商品基本信息</h2>
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row">
              <div className="relative mx-auto aspect-square w-full max-w-[200px] shrink-0 overflow-hidden rounded-lg bg-muted sm:mx-0">
                <Image
                  src={MOCK_COMPETITOR_PRODUCT.imageUrl}
                  alt={MOCK_COMPETITOR_PRODUCT.title}
                  fill
                  className="object-cover"
                  sizes="200px"
                />
              </div>
              <div className="flex flex-1 flex-col justify-center gap-2">
                <h3 className="text-lg font-semibold leading-snug">
                  {MOCK_COMPETITOR_PRODUCT.title}
                </h3>
                <p className="text-2xl font-bold text-primary">
                  {MOCK_COMPETITOR_PRODUCT.currency}{" "}
                  {MOCK_COMPETITOR_PRODUCT.price.toFixed(2)}
                </p>
                <p className="text-sm text-muted-foreground">
                  评分{" "}
                  <span className="font-medium text-foreground">
                    {MOCK_COMPETITOR_PRODUCT.rating}
                  </span>{" "}
                  / 5 · {MOCK_COMPETITOR_PRODUCT.reviewCount.toLocaleString("zh-CN")} 条评价
                </p>
                <p className="text-xs text-muted-foreground">查询：{query.trim()}</p>
              </div>
            </div>
          </section>

          <section aria-label="价格走势">
            <h2 className="mb-3 text-sm font-semibold">30 天价格走势（Mock）</h2>
            <div className="h-[280px] w-full rounded-xl border border-border bg-card p-3 shadow-sm">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={4} />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    formatter={(v) => [`$${Number(v).toFixed(2)}`, "价格"]}
                    labelFormatter={(l) => `日期 ${l}`}
                  />
                  <Line type="monotone" dataKey="price" stroke="#6366f1" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section aria-label="差评关键词">
            <h2 className="mb-3 text-sm font-semibold">差评关键词</h2>
            <div className="flex flex-wrap gap-2 rounded-xl border border-border bg-card p-4 shadow-sm">
              {MOCK_NEGATIVE_KEYWORDS.map((kw) => (
                <span
                  key={kw}
                  className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-foreground"
                >
                  {kw}
                </span>
              ))}
            </div>
          </section>

          <section aria-label="关键词分析">
            <h2 className="mb-3 text-sm font-semibold">关键词分析（含搜索量估算）</h2>
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    <th className="px-4 py-2 font-medium">关键词</th>
                    <th className="px-4 py-2 font-medium">月搜索量（估）</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_SEO_KEYWORDS.map((row) => (
                    <tr key={row.keyword} className="border-b border-border last:border-0">
                      <td className="px-4 py-2">{row.keyword}</td>
                      <td className="px-4 py-2 tabular-nums text-muted-foreground">
                        {row.volume.toLocaleString("zh-CN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-label="已监控">
            <h2 className="mb-3 text-sm font-semibold">已监控列表（Mock）</h2>
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/40">
                  <tr>
                    <th className="px-4 py-2 font-medium">商品</th>
                    <th className="px-4 py-2 font-medium">当前价</th>
                    <th className="px-4 py-2 font-medium">加入时价格</th>
                    <th className="px-4 py-2 font-medium">涨跌</th>
                  </tr>
                </thead>
                <tbody>
                  {MOCK_MONITORED.map((row) => {
                    const p = pctChange(row.currentPrice, row.joinedPrice);
                    const up = p > 0;
                    const flat = Math.abs(p) < 0.0001;
                    return (
                      <tr key={row.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium">{row.name}</td>
                        <td className="px-4 py-3 tabular-nums">
                          {row.currency} {row.currentPrice.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-muted-foreground">
                          {row.currency} {row.joinedPrice.toFixed(2)}
                        </td>
                        <td
                          className={`px-4 py-3 tabular-nums font-medium ${
                            flat
                              ? "text-muted-foreground"
                              : up
                                ? "text-red-600"
                                : "text-emerald-600"
                          }`}
                        >
                          {flat ? "—" : `${up ? "+" : ""}${p.toFixed(1)}%`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
