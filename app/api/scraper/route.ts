import { NextResponse } from "next/server";

export async function POST() {
  try {
    return NextResponse.json(
      { message: "占位：后续触发服务端爬虫任务。" },
      { status: 501 },
    );
  } catch (e) {
    console.error("[api/scraper]", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
