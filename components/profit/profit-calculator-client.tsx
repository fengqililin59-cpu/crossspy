"use client";

import { useMemo, useState } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { calculateProfit } from "@/lib/profit/calculate";

const PIE_COLORS = ["#6366f1", "#22c55e", "#f97316", "#eab308", "#94a3b8"];

function parseMoney(raw: string): number {
  const n = parseFloat(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function formatUsd(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function formatPct(n: number) {
  return `${n.toFixed(1)}%`;
}

export function ProfitCalculatorClient() {
  const [salePrice, setSalePrice] = useState("29.99");
  const [purchaseCost, setPurchaseCost] = useState("8.50");
  const [shipping, setShipping] = useState("1.20");
  const [commissionPct, setCommissionPct] = useState("15");
  const [fbaFees, setFbaFees] = useState("4.50");
  const [otherFees, setOtherFees] = useState("0.50");

  const metrics = useMemo(() => {
    const P = parseMoney(salePrice);
    const commissionRate = (parseFloat(commissionPct) || 0) / 100;
    return calculateProfit({
      salePrice: P,
      purchaseCost: parseMoney(purchaseCost),
      shipping: parseMoney(shipping),
      commissionRate,
      fbaFees: parseMoney(fbaFees),
      otherFees: parseMoney(otherFees),
    });
  }, [salePrice, purchaseCost, shipping, commissionPct, fbaFees, otherFees]);

  const pieData = useMemo(() => {
    const C = parseMoney(purchaseCost);
    const SH = parseMoney(shipping);
    const F = parseMoney(fbaFees);
    const O = parseMoney(otherFees);
    const P = parseMoney(salePrice);
    const r = (parseFloat(commissionPct) || 0) / 100;
    const commission = P * r;

    return [
      { name: "采购成本", value: C },
      { name: "头程运费", value: SH },
      { name: "平台佣金", value: commission },
      { name: "FBA 费用", value: F },
      { name: "其他费用", value: O },
    ].filter((d) => d.value > 0);
  }, [salePrice, purchaseCost, shipping, commissionPct, fbaFees, otherFees]);

  const hasPie = pieData.length > 0;

  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">利润计算器</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          纯前端实时计算；饼图按各项美元支出占比展示（含按当前售价估算的佣金）。
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <section
          aria-label="费用输入"
          className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <h2 className="text-sm font-semibold">输入</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="商品售价 ($)"
              value={salePrice}
              onChange={setSalePrice}
              className={inputClass}
            />
            <Field
              label="采购成本 ($)"
              value={purchaseCost}
              onChange={setPurchaseCost}
              className={inputClass}
            />
            <Field
              label="头程运费 ($)"
              value={shipping}
              onChange={setShipping}
              className={inputClass}
            />
            <div className="sm:col-span-2">
              <Field
                label="平台佣金率 (%)"
                value={commissionPct}
                onChange={setCommissionPct}
                className={inputClass}
                hint="默认 15%，对应亚马逊常见比例，可自行修改"
              />
            </div>
            <Field
              label="FBA 费用 ($)"
              value={fbaFees}
              onChange={setFbaFees}
              className={inputClass}
            />
            <Field
              label="其他费用 ($)"
              value={otherFees}
              onChange={setOtherFees}
              className={inputClass}
            />
          </div>
        </section>

        <section
          aria-label="计算结果"
          className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <h2 className="text-sm font-semibold">结果</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            <Metric label="净利润" value={formatUsd(metrics.netProfit)} />
            <Metric label="利润率" value={formatPct(metrics.profitMarginPct)} />
            <Metric label="ROI" value={formatPct(metrics.roiPct)} />
            <Metric label="盈亏平衡价格" value={formatUsd(metrics.breakEvenPrice)} />
          </dl>
          <p className="text-xs text-muted-foreground">
            ROI 分母为「采购 + 头程 + FBA + 其他」；盈亏平衡价为在当前佣金率下使净利润为零的售价。
          </p>

          <div>
            <h3 className="mb-2 text-sm font-medium">费用占比</h3>
            {hasPie ? (
              <div className="h-[280px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={88}
                      label={({ name, percent }) =>
                        `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                      }
                    >
                      {pieData.map((entry, i) => (
                        <Cell
                          key={`${entry.name}-${i}`}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) =>
                        formatUsd(typeof value === "number" ? value : Number(value) || 0)
                      }
                      contentStyle={{ fontSize: 12 }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                请输入售价或各项费用后，饼图将展示占比。
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  className,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className: string;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm sm:col-span-1">
      <span className="font-medium text-foreground">{label}</span>
      <input
        type="text"
        inputMode="decimal"
        className={className}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 px-3 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
