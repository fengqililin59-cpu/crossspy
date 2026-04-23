import { NextResponse } from "next/server";

export async function GET() {
  try {
    return NextResponse.json({
      user: null,
      message: "占位：后续与认证会话联动。",
    });
  } catch (e) {
    console.error("[api/user]", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
