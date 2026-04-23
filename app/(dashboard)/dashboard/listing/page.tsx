import type { Metadata } from "next";
import { ListingPageClient } from "@/components/listing/listing-page-client";

export const metadata: Metadata = {
  title: "AI Listing",
  description: "使用 Claude 生成多平台商品 Listing。",
};

export default function ListingPage() {
  return <ListingPageClient />;
}
