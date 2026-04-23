import type { ListingAiResult } from "@/types/listing-ai";

function stripCodeFence(text: string) {
  const trimmed = text.trim();
  const fence = /^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i.exec(trimmed);
  if (fence) return fence[1].trim();
  return trimmed;
}

export function parseListingJson(text: string): ListingAiResult {
  const raw = stripCodeFence(text);
  const data = JSON.parse(raw) as Record<string, unknown>;

  const title = typeof data.title === "string" ? data.title : "";
  const description = typeof data.description === "string" ? data.description : "";
  const bulletPoints = Array.isArray(data.bulletPoints)
    ? data.bulletPoints.filter((x): x is string => typeof x === "string")
    : [];
  const keywords = Array.isArray(data.keywords)
    ? data.keywords.filter((x): x is string => typeof x === "string")
    : [];

  if (!title || bulletPoints.length === 0) {
    throw new Error("模型返回的 JSON 缺少 title 或 bulletPoints");
  }

  return { title, bulletPoints, description, keywords };
}
