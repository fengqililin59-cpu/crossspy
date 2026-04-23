import type { Metadata } from "next";
import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import { BarChart3, LineChart as LineChartIcon, Sparkles, Wallet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    title: "爆品雷达",
    desc: "多平台榜单与趋势评分，快速发现高潜商品。",
    icon: BarChart3,
  },
  {
    title: "AI Listing",
    desc: "Claude 驱动，一键生成多语言标题、卖点与 SEO 词。",
    icon: Sparkles,
  },
  {
    title: "竞品监控",
    desc: "价格与关键词洞察，Mock 分析流程已可预览。",
    icon: LineChartIcon,
  },
  {
    title: "利润计算",
    desc: "佣金、FBA 与头程费用一目了然，实时 ROI 与饼图。",
    icon: Wallet,
  },
] as const;

const pricing = [
  {
    name: "免费版",
    price: "¥0",
    sub: "适合体验与轻量试用",
    bullets: ["爆品浏览 20 次/日", "AI Listing 5 次/月", "竞品监控 2 个"],
    cta: "免费开始",
    href: "/register",
    highlight: false,
  },
  {
    name: "基础版",
    price: "¥99",
    sub: "/ 月 · 小团队起步",
    bullets: ["爆品浏览 200 次/日", "AI Listing 50 次/月", "竞品监控 20 个"],
    cta: "选择基础版",
    href: "/register",
    highlight: false,
  },
  {
    name: "专业版",
    price: "¥299",
    sub: "/ 月 · 全能力解锁",
    bullets: ["爆品浏览不限", "AI Listing 500 次/月", "竞品监控 100 个"],
    cta: "选择专业版",
    href: "/register",
    highlight: true,
  },
] as const;

export const metadata: Metadata = {
  title: { absolute: "CrossSpy — 跨境电商智能选品与运营助手" },
  description:
    "爆品雷达、AI Listing、竞品监控、利润计算一站完成。免费开始，助力亚马逊 / 速卖通 / TikTok 卖家高效选品。",
  keywords: [
    "CrossSpy",
    "跨境选品",
    "爆品雷达",
    "AI Listing",
    "竞品监控",
    "亚马逊选品",
  ],
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950/90 to-slate-950 text-slate-50">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-bold tracking-tight text-white">CrossSpy</span>
          <nav className="flex items-center gap-2 sm:gap-3">
            <SignedIn>
              <Link
                href="/dashboard"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "bg-white text-slate-900 hover:bg-white/90",
                )}
              >
                进入控制台
              </Link>
            </SignedIn>
            <SignedOut>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "text-slate-200 hover:bg-white/10 hover:text-white",
                )}
              >
                登录
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "bg-indigo-500 text-white hover:bg-indigo-400",
                )}
              >
                注册
              </Link>
            </SignedOut>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/25 via-transparent to-transparent"
            aria-hidden
          />
          <div className="relative mx-auto max-w-4xl text-center">
            <p className="mb-4 text-sm font-medium uppercase tracking-widest text-indigo-300/90">
              Cross-border intelligence
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              CrossSpy
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300 sm:text-xl">
              跨境电商智能选品与运营助手 — 榜单、Listing、竞品与利润，一站打通。
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <SignedOut>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "min-w-[140px] bg-white text-slate-900 shadow-lg shadow-indigo-500/20 hover:bg-white/90",
                  )}
                >
                  免费开始
                </Link>
              </SignedOut>
              <SignedIn>
                <Link
                  href="/dashboard"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "min-w-[140px] bg-white text-slate-900 shadow-lg hover:bg-white/90",
                  )}
                >
                  进入控制台
                </Link>
              </SignedIn>
              <Link
                href="#features"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "min-w-[140px] border-white/30 bg-white/5 text-white backdrop-blur hover:bg-white/10",
                )}
              >
                查看功能
              </Link>
            </div>
          </div>
        </section>

        <section
          id="features"
          className="border-t border-white/10 bg-slate-950/50 px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-2xl font-bold text-white sm:text-3xl">
              核心能力
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-slate-400">
              面向亚马逊、速卖通与 TikTok 卖家的日常选品与运营工作流。
            </p>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ title, desc, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-xl shadow-black/20 backdrop-blur transition hover:border-indigo-400/40 hover:bg-white/[0.07]"
                >
                  <div className="mb-4 inline-flex rounded-xl bg-indigo-500/20 p-3 text-indigo-200">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="pricing"
          className="border-t border-white/10 px-4 py-20 sm:px-6"
        >
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-2xl font-bold text-white sm:text-3xl">
              定价
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-slate-400">
              升级与 Stripe 支付在控制台完成；以下为 PRD 人民币标价展示。
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {pricing.map((tier) => (
                <div
                  key={tier.name}
                  className={cn(
                    "flex flex-col rounded-2xl border bg-white/[0.03] p-8 shadow-xl backdrop-blur",
                    tier.highlight
                      ? "border-indigo-400/60 ring-2 ring-indigo-400/40"
                      : "border-white/10",
                  )}
                >
                  {tier.highlight ? (
                    <span className="mb-3 w-fit rounded-full bg-indigo-500/30 px-3 py-1 text-xs font-medium text-indigo-100">
                      推荐
                    </span>
                  ) : (
                    <span className="mb-3 h-6" aria-hidden />
                  )}
                  <h3 className="text-xl font-semibold text-white">{tier.name}</h3>
                  <p className="mt-2 text-3xl font-bold text-white">{tier.price}</p>
                  <p className="text-sm text-slate-400">{tier.sub}</p>
                  <ul className="mt-6 flex-1 space-y-2 text-sm text-slate-300">
                    {tier.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span className="text-indigo-300">✓</span>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={tier.href}
                    className={cn(
                      buttonVariants({ variant: tier.highlight ? "default" : "outline" }),
                      "mt-8 w-full justify-center",
                      tier.highlight
                        ? "bg-indigo-500 hover:bg-indigo-400"
                        : "border-white/25 bg-transparent text-white hover:bg-white/10",
                    )}
                  >
                    {tier.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-10 text-center text-sm text-slate-500 sm:px-6">
        <p>© {new Date().getFullYear()} CrossSpy. 保留所有权利。</p>
      </footer>
    </div>
  );
}
