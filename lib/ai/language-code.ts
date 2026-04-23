/** 将界面语言名映射为短码写入 listings.language（≤10 字符） */
export function listingLanguageCode(label: string): string {
  const map: Record<string, string> = {
    英语: "en",
    德语: "de",
    法语: "fr",
    日语: "ja",
    西班牙语: "es",
  };
  const code = map[label] ?? label;
  return code.slice(0, 10);
}
