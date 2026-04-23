import Anthropic from "@anthropic-ai/sdk";

export const ANTHROPIC_MODEL = "claude-sonnet-4-20250514" as const;

let _client: Anthropic | null = null;

function ensureClient(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

/** 获取 Anthropic 客户端单例（推荐在路由中使用） */
export function getAnthropic(): Anthropic {
  return ensureClient();
}

/**
 * 与 SDK 一致的客户端代理，便于 `import { anthropic }` 后调用 `anthropic.messages.create(...)`。
 */
export const anthropic = new Proxy({} as Anthropic, {
  get(_target, prop: keyof Anthropic) {
    const client = ensureClient();
    const value = Reflect.get(client, prop) as unknown;
    return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(client) : value;
  },
});
