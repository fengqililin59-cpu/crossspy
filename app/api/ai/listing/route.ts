import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { anthropic, ANTHROPIC_MODEL } from "@/lib/anthropic";
import { getOrCreateAppUserForClerk } from "@/lib/auth/ensure-user";
import {
  LISTING_SYSTEM_PROMPT,
  buildListingUserPrompt,
} from "@/lib/ai/listing-prompts";
import { listingLanguageCode } from "@/lib/ai/language-code";
import {
  countUserListingsThisMonth,
  getListingGenerationLimit,
  isListingQuotaExceeded,
  quotaErrorMessage,
} from "@/lib/ai/listing-quota";
import { parseListingJson } from "@/lib/ai/parse-listing-json";
import { normalizePlanId } from "@/lib/plans";
import { prisma } from "@/lib/db/prisma";
import type { ListingAiRequest, ListingAiResult } from "@/types/listing-ai";

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "服务器未配置 ANTHROPIC_API_KEY" },
      { status: 503 },
    );
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL 未配置，无法校验配额与保存生成记录" },
      { status: 503 },
    );
  }

  const { userId } = auth();
  if (!userId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  let body: ListingAiRequest;
  try {
    body = (await req.json()) as ListingAiRequest;
  } catch {
    return NextResponse.json({ error: "请求体必须是 JSON" }, { status: 400 });
  }

  const productInfo = typeof body.productInfo === "string" ? body.productInfo.trim() : "";
  if (!productInfo) {
    return NextResponse.json({ error: "商品名称/描述不能为空" }, { status: 400 });
  }

  const platform = typeof body.platform === "string" ? body.platform.trim() : "Amazon";
  const language = typeof body.language === "string" ? body.language.trim() : "英语";
  const keyPoints = Array.isArray(body.keyPoints)
    ? body.keyPoints.filter(
        (s): s is string => typeof s === "string" && s.trim().length > 0,
      )
    : undefined;
  const targetAudience =
    typeof body.targetAudience === "string" ? body.targetAudience.trim() : undefined;

  let appUser;
  try {
    const clerk = await currentUser();
    const email =
      clerk?.primaryEmailAddress?.emailAddress ??
      `${userId.replace(/[^a-zA-Z0-9_-]/g, "_")}@clerk.crossspy.app`;
    const name =
      clerk?.fullName?.trim() ||
      clerk?.username?.trim() ||
      null;
    appUser = await getOrCreateAppUserForClerk({
      clerkUserId: userId,
      email,
      name,
    });
  } catch (e) {
    console.error("[api/ai/listing] user init", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "用户数据初始化失败" }, { status: 503 });
  }

  const planId = normalizePlanId(appUser.plan);
  const limit = getListingGenerationLimit(appUser.plan);
  let used = 0;
  try {
    used = await countUserListingsThisMonth(appUser.id);
  } catch (e) {
    console.error("[api/ai/listing] quota read", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "无法读取本月生成次数" }, { status: 503 });
  }

  if (isListingQuotaExceeded(used, limit)) {
    return NextResponse.json(
      {
        error: "QUOTA_EXCEEDED",
        message: quotaErrorMessage(planId, limit, used),
      },
      { status: 403 },
    );
  }

  const userPrompt = buildListingUserPrompt({
    productInfo,
    platform,
    language,
    targetAudience,
    keyPoints,
  });

  let listing: ListingAiResult;
  try {
    const response = await anthropic.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 4096,
      system: LISTING_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const block = response.content[0];
    if (!block || block.type !== "text") {
      return NextResponse.json(
        { error: "模型未返回文本内容" },
        { status: 502 },
      );
    }

    try {
      listing = parseListingJson(block.text);
    } catch (e) {
      console.error("[api/ai/listing] parse", e instanceof Error ? e.message : "unknown");
      return NextResponse.json(
        { error: "无法解析模型返回的 JSON" },
        { status: 502 },
      );
    }
  } catch (e) {
    console.error("[api/ai/listing] anthropic", e instanceof Error ? e.message : "unknown");
    return NextResponse.json(
      { error: "AI 生成失败，请稍后重试" },
      { status: 500 },
    );
  }

  try {
    await prisma.listing.create({
      data: {
        userId: appUser.id,
        platform: platform.slice(0, 50),
        language: listingLanguageCode(language),
        title: listing.title,
        bulletPoints: listing.bulletPoints,
        description: listing.description,
        keywords: listing.keywords,
      },
    });
  } catch (e) {
    console.error("[api/ai/listing] prisma write", e instanceof Error ? e.message : "unknown");
    return NextResponse.json(
      {
        error: "生成成功但写入数据库失败",
        listing,
      },
      { status: 500 },
    );
  }

  return NextResponse.json(listing);
}
