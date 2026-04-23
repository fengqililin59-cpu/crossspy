"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Copy, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ListingAiRequest, ListingAiResult } from "@/types/listing-ai";

const PLATFORMS = [
  { value: "Amazon", label: "Amazon" },
  { value: "eBay", label: "eBay" },
  { value: "Shopify", label: "Shopify" },
] as const;

const LANGUAGES = [
  { value: "英语", label: "英语" },
  { value: "德语", label: "德语" },
  { value: "法语", label: "法语" },
  { value: "日语", label: "日语" },
  { value: "西班牙语", label: "西班牙语" },
] as const;

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function useCopy() {
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
  }, []);
  return copy;
}

export function ListingPageClient() {
  const copy = useCopy();
  const [productInfo, setProductInfo] = useState("");
  const [platform, setPlatform] = useState<string>("Amazon");
  const [language, setLanguage] = useState<string>("英语");
  const [keyPoints, setKeyPoints] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ListingAiResult | null>(null);
  const [lastPayload, setLastPayload] = useState<ListingAiRequest | null>(null);

  const addKeyPoint = () => setKeyPoints((k) => [...k, ""]);
  const removeKeyPoint = (index: number) =>
    setKeyPoints((k) => k.filter((_, i) => i !== index));
  const setKeyPoint = (index: number, value: string) =>
    setKeyPoints((k) => k.map((v, i) => (i === index ? value : v)));

  const buildPayload = useCallback((): ListingAiRequest => {
    const points = keyPoints.map((s) => s.trim()).filter(Boolean);
    return {
      productInfo: productInfo.trim(),
      platform,
      language,
      keyPoints: points.length ? points : undefined,
    };
  }, [productInfo, platform, language, keyPoints]);

  const runGenerate = useCallback(
    async (payload: ListingAiRequest) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/ai/listing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as ListingAiResult & {
          error?: string;
          message?: string;
          detail?: string;
        };
        if (!res.ok) {
          if (res.status === 403) {
            setError(
              json.message ||
                json.error ||
                "本月额度已用完，请升级套餐",
            );
            return;
          }
          throw new Error(
            json.error || json.detail || `请求失败 (${res.status})`,
          );
        }
        setResult({
          title: json.title,
          bulletPoints: json.bulletPoints,
          description: json.description,
          keywords: json.keywords,
        });
        setLastPayload(payload);
      } catch (e) {
        setError(e instanceof Error ? e.message : "生成失败");
        setResult(null);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const onGenerate = () => {
    const payload = buildPayload();
    if (!payload.productInfo.trim()) {
      setError("请填写商品名称或描述");
      return;
    }
    void runGenerate(payload);
  };

  const onRegenerate = () => {
    const payload = lastPayload ?? buildPayload();
    if (!payload.productInfo.trim()) {
      setError("请填写商品名称或描述");
      return;
    }
    void runGenerate(payload);
  };

  const copyAll = () => {
    if (!result) return;
    const text = [
      `标题：\n${result.title}`,
      "",
      "Bullet Points：",
      ...result.bulletPoints.map((b, i) => `${i + 1}. ${b}`),
      "",
      `描述：\n${result.description}`,
      "",
      `关键词：\n${result.keywords.join(", ")}`,
    ].join("\n");
    void copy(text);
  };

  return (
    <div className="p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">AI Listing 生成器</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          使用 Claude 生成多平台 Listing；右侧可逐段复制或一键复制全部。
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <section
          aria-label="输入"
          className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">商品名称 / 描述</span>
            <textarea
              className="min-h-[140px] w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="输入商品名称、卖点素材、规格等…"
              value={productInfo}
              onChange={(e) => setProductInfo(e.target.value)}
              disabled={loading}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">目标平台</span>
              <select
                className={selectClass}
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                disabled={loading}
              >
                {PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium">目标语言</span>
              <select
                className={selectClass}
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={loading}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">核心卖点</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={addKeyPoint}
                disabled={loading}
              >
                <Plus className="size-3.5" />
                添加
              </Button>
            </div>
            <div className="space-y-2">
              {keyPoints.map((line, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    placeholder={`卖点 ${i + 1}`}
                    value={line}
                    onChange={(e) => setKeyPoint(i, e.target.value)}
                    disabled={loading}
                  />
                  {keyPoints.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      onClick={() => removeKeyPoint(i)}
                      disabled={loading}
                      aria-label="删除卖点"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {error ? (
            <div
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              role="alert"
            >
              <p>{error}</p>
              {(error.includes("额度") || error.includes("升级")) && (
                <p className="mt-2">
                  <Link
                    href="/dashboard/billing"
                    className="font-medium text-destructive underline underline-offset-4"
                  >
                    前往订阅与账单
                  </Link>
                </p>
              )}
            </div>
          ) : null}

          <Button
            type="button"
            className="w-full"
            onClick={onGenerate}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                生成中…
              </>
            ) : (
              "生成"
            )}
          </Button>
        </section>

        <section
          aria-label="预览"
          className="relative space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          {!result && !loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              填写左侧信息后点击「生成」，结果将显示在此处。
            </p>
          ) : null}

          {loading && !result ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
              <Loader2 className="size-10 animate-spin" />
              <p className="text-sm">正在调用 Claude 生成 Listing…</p>
            </div>
          ) : null}

          {result ? (
            <>
              <PreviewBlock
                title="标题"
                content={result.title}
                onCopy={() => void copy(result.title)}
              />
              <PreviewBlock
                title="Bullet Points（5 条）"
                content={result.bulletPoints.map((b, i) => `${i + 1}. ${b}`).join("\n")}
                onCopy={() =>
                  void copy(result.bulletPoints.map((b, i) => `${i + 1}. ${b}`).join("\n"))
                }
              />
              <PreviewBlock
                title="描述"
                content={result.description}
                onCopy={() => void copy(result.description)}
              />
              <PreviewBlock
                title="SEO 关键词"
                content={result.keywords.join(", ")}
                onCopy={() => void copy(result.keywords.join(", "))}
              />

              <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row">
                <Button type="button" variant="secondary" className="flex-1 gap-2" onClick={copyAll}>
                  <Copy className="size-4" />
                  复制全部
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={onRegenerate}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      重新生成中…
                    </>
                  ) : (
                    "重新生成"
                  )}
                </Button>
              </div>
            </>
          ) : null}

          {loading && result ? (
            <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              正在重新生成…
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function PreviewBlock({
  title,
  content,
  onCopy,
}: {
  title: string;
  content: string;
  onCopy: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/50">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-sm font-medium">{title}</span>
        <Button type="button" variant="ghost" size="sm" className="gap-1" onClick={onCopy}>
          <Copy className="size-3.5" />
          复制
        </Button>
      </div>
      <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words p-3 text-sm text-foreground">
        {content || "—"}
      </pre>
    </div>
  );
}
