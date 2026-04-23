import type { Metadata } from "next";
import { PagePlaceholder } from "@/components/page-placeholder";

export const metadata: Metadata = {
  title: "设置",
  description: "账户与偏好设置。",
};

export default function SettingsPage() {
  return (
    <PagePlaceholder title="设置" description="账号与偏好设置将在此实现。" />
  );
}
