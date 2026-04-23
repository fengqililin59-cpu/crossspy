import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  try {
    return NextResponse.json({
      id: params.id,
      product: null,
      message: "占位：后续返回商品详情与价格历史。",
    });
  } catch (e) {
    console.error("[api/products/id]", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
