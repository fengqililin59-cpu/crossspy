import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = {
  title: "我的选品库",
  description: "收藏与管理候选商品。",
};

export default function SavedProductsPage() {
  return (
    <PagePlaceholder
      title="我的选品库"
      description="用户收藏与状态筛选将在此实现。"
    />
  );
}
