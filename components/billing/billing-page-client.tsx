"use client";

import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PLANS,
  PLAN_IDS,
  type PlanId,
  canUpgradeTo,
  formatLimit,
} from "@/lib/plans";
import {
  STRIPE_CHECKOUT_PLANS,
  type StripeCheckoutPlanId,
} from "@/lib/billing/stripe-checkout";

function limitLines(planId: PlanId) {
  const { limits } = PLANS[planId];
  return [
    `每日爆品浏览：${formatLimit(limits.dailyTrendingViews, " 次")}`,
    `每月 AI Listing 生成：${formatLimit(limits.listingGenerations, " 次")}`,
    `竞品监控数量：${formatLimit(limits.competitorMonitors, " 个")}`,
    `选品库保存：${formatLimit(limits.savedProducts, " 个")}`,
  ];
}

function stripeUsdLine(planId: PlanId): string | null {
  if (planId === "basic" || planId === "pro" || planId === "enterprise") {
    const usd = STRIPE_CHECKOUT_PLANS[planId as StripeCheckoutPlanId].usd;
    return `Stripe 订阅：$${usd}/月（USD）`;
  }
  return null;
}

export function BillingPageClient({
  currentPlanId,
  showSuccess,
}: {
  currentPlanId: string;
  showSuccess: boolean;
}) {
  const current = PLAN_IDS.includes(currentPlanId as PlanId)
    ? (currentPlanId as PlanId)
    : "free";

  const [successOpen, setSuccessOpen] = useState(showSuccess);
  const [checkoutLoading, setCheckoutLoading] = useState<PlanId | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (showSuccess) setSuccessOpen(true);
  }, [showSuccess]);

  const startCheckout = useCallback(async (plan: PlanId) => {
    if (plan === "free") return;
    setCheckoutError(null);
    setCheckoutLoading(plan);
    try {
      const res = await fetch("/api/billing/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || `请求失败 (${res.status})`);
      }
      if (!data.url) {
        throw new Error("未返回结账地址");
      }
      window.location.href = data.url;
    } catch (e) {
      setCheckoutError(e instanceof Error ? e.message : "无法跳转 Stripe");
    } finally {
      setCheckoutLoading(null);
    }
  }, []);

  return (
    <div className="p-6 lg:p-8">
      {successOpen ? (
        <div
          className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-100"
          role="status"
        >
          <p className="font-medium">升级成功！套餐已生效，感谢支持。</p>
          <button
            type="button"
            className="rounded-md p-1 text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-200"
            aria-label="关闭"
            onClick={() => setSuccessOpen(false)}
          >
            <X className="size-4" />
          </button>
        </div>
      ) : null}

      {checkoutError ? (
        <div
          className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {checkoutError}
        </div>
      ) : null}

      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">订阅与账单</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          付费套餐通过 Stripe 安全结账（美元标价）；成功支付后自动同步数据库与 Clerk
          资料。
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {PLAN_IDS.map((id) => {
          const plan = PLANS[id];
          const isCurrent = id === current;
          const showUpgrade = canUpgradeTo(current, id);
          const usdNote = stripeUsdLine(id);
          const loadingHere = checkoutLoading === id;

          return (
            <article
              key={id}
              className={`flex flex-col rounded-xl border bg-card p-5 shadow-sm ${
                isCurrent
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-border"
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold">{plan.name}</h2>
                  <p className="mt-1 text-2xl font-bold">
                    {plan.price === 0 ? (
                      <span>免费</span>
                    ) : (
                      <>
                        ¥{plan.price}
                        <span className="text-sm font-normal text-muted-foreground"> / 月</span>
                      </>
                    )}
                  </p>
                  {usdNote ? (
                    <p className="mt-1 text-xs text-muted-foreground">{usdNote}</p>
                  ) : null}
                </div>
                {isCurrent ? (
                  <span className="shrink-0 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                    当前计划
                  </span>
                ) : null}
              </div>

              <ul className="mb-6 flex-1 space-y-2 text-sm text-muted-foreground">
                {limitLines(id).map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="text-primary">·</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              {showUpgrade ? (
                <Button
                  type="button"
                  className="w-full"
                  disabled={loadingHere}
                  onClick={() => void startCheckout(id)}
                >
                  {loadingHere ? "跳转 Stripe…" : "升级"}
                </Button>
              ) : isCurrent ? (
                <Button className="w-full" variant="secondary" disabled>
                  使用中
                </Button>
              ) : (
                <Button className="w-full" variant="outline" disabled title="敬请期待">
                  切换
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
