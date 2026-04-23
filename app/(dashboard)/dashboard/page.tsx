import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "概览",
  description: "CrossSpy 控制台数据概览与快捷入口。",
};

export default function DashboardHomePage() {
  return <DashboardOverview />;
}
