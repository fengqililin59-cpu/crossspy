import Link from "next/link";
import Image from "next/image";
import { BarChart3, LineChart as LineChartIcon, Sparkles, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getDashboardOverviewData } from "@/lib/dashboard/overview-data";

const shortcuts = [
  { href: "/dashboard/trending", label: "爆品雷达", desc: "榜单与筛选", icon: BarChart3 },
  { href: "/dashboard/listing", label: "AI Listing", desc: "多语言生成", icon: Sparkles },
  { href: "/dashboard/competitor", label: "竞品分析", desc: "监控与洞察", icon: LineChartIcon },
  { href: "/dashboard/profit", label: "利润计算", desc: "成本与 ROI", icon: Wallet },
] as const;

const PLATFORM_LABEL: Record<string, string> = {
  amazon: "Amazon",
  aliexpress: "速卖通",
  tiktok: "TikTok",
};

export async function DashboardOverview() {
  const d = await getDashboardOverviewData();

  return (
    <div className="p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          你好，{d.displayName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          这是你的 CrossSpy 控制台概览。爆品条数为 Mock 演示数据，其余指标来自数据库。
        </p>
      </header>

      <section aria-label="统计" className="mb-10">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="今日爆品（Mock）"
            value={String(d.todayTrendingCount)}
            hint="UTC 自然日 · 演示滚动时间"
          />
          <StatCard
            title="本月 Listing 生成"
            value={String(d.listingThisMonth)}
            hint="当前自然月"
          />
          <StatCard title="监控商品数" value={String(d.monitorCount)} hint="competitor_monitors" />
          <StatCard title="当前套餐" value={d.planName} hint={d.planId} />
        </div>
      </section>

      <section aria-label="快捷入口" className="mb-10">
        <h2 className="mb-4 text-sm font-semibold text-foreground">快捷入口</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shortcuts.map(({ href, label, desc, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md"
            >
              <div className="mb-3 inline-flex rounded-lg bg-muted p-2 text-muted-foreground group-hover:text-foreground">
                <Icon className="size-5" aria-hidden />
              </div>
              <span className="font-medium">{label}</span>
              <span className="text-xs text-muted-foreground">{desc}</span>
              <span
                className={cn(
                  buttonVariants({ variant: "link", size: "sm" }),
                  "mt-2 h-auto px-0 text-primary",
                )}
              >
                进入 →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="最新爆品">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">最新爆品（Mock）</h2>
          <Link
            href="/dashboard/trending"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-8")}
          >
            查看全部
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {d.latestTrending.map((p) => (
            <article
              key={p.id}
              className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
            >
              <div className="relative aspect-[4/3] w-full bg-muted">
                {p.imageUrl ? (
                  <Image
                    src={p.imageUrl}
                    alt={p.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 20vw"
                  />
                ) : null}
                <span className="absolute left-2 top-2 rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-medium">
                  {PLATFORM_LABEL[p.platform] ?? p.platform}
                </span>
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-xs font-medium leading-snug">{p.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {p.currency} {p.price?.toFixed(2) ?? "—"}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}
