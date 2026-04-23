import { NextRequest, NextResponse } from "next/server";
import {
  MOCK_TRENDING_PRODUCTS,
  filterAndSortTrendingProducts,
} from "@/lib/mocks/trending-products";
import type { TrendingProductsResponse, TrendingSortKey } from "@/types/trending";

const SORT_OPTIONS: TrendingSortKey[] = [
  "trend_score",
  "monthly_sales",
  "rating",
  "price",
];

function parseSort(raw: string | null): TrendingSortKey {
  if (raw && SORT_OPTIONS.includes(raw as TrendingSortKey)) {
    return raw as TrendingSortKey;
  }
  return "trend_score";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const platform = searchParams.get("platform");
    const category = searchParams.get("category");
    const sortBy = parseSort(searchParams.get("sortBy"));
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20") || 20));

    const filtered = filterAndSortTrendingProducts(MOCK_TRENDING_PRODUCTS, {
      platform: platform || undefined,
      category: category || undefined,
      sortBy,
    });

    const total = filtered.length;
    const offset = (page - 1) * limit;
    const slice = filtered.slice(offset, offset + limit);

    const body: TrendingProductsResponse = {
      products: slice,
      total,
      page,
      hasMore: offset + slice.length < total,
    };

    return NextResponse.json(body);
  } catch (e) {
    console.error("[api/products/trending]", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
