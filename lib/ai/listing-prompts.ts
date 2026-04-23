/** PRD 4.2 — system / user prompt 模板 */

export const LISTING_SYSTEM_PROMPT = `你是一位专业的跨境电商 Listing 优化专家，拥有10年亚马逊/eBay 运营经验。
你熟悉各平台的 SEO 规则、A9 算法和买家心理。
生成的 Listing 需要：
1. 标题包含核心关键词，控制在200字符以内
2. 5条 Bullet Points 每条突出一个核心卖点，以大写动词开头
3. 描述部分场景化，激发购买欲望
4. 提取10-15个 SEO 长尾关键词
请用 JSON 格式返回，不要有任何额外文字。`;

export function buildListingUserPrompt(params: {
  productInfo: string;
  platform: string;
  language: string;
  targetAudience?: string;
  keyPoints?: string[];
}) {
  const { productInfo, platform, language, targetAudience, keyPoints } = params;
  const audience = targetAudience?.trim() || "通用消费者";
  const points =
    keyPoints?.filter((s) => s.trim()).length && keyPoints
      ? keyPoints.filter((s) => s.trim()).join("、")
      : "请根据商品自动提取";

  return `请为以下商品生成${language}语言的${platform}平台 Listing：
商品信息：${productInfo}
目标受众：${audience}
核心卖点：${points}

返回 JSON 格式：
{
  "title": "商品标题",
  "bulletPoints": ["卖点1", "卖点2", "卖点3", "卖点4", "卖点5"],
  "description": "详细描述（500-1000字）",
  "keywords": ["关键词1", "关键词2", ...]
}`;
}
