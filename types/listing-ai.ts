export type ListingAiRequest = {
  productInfo: string;
  platform: string;
  language: string;
  targetAudience?: string;
  keyPoints?: string[];
};

export type ListingAiResult = {
  title: string;
  bulletPoints: string[];
  description: string;
  keywords: string[];
};
