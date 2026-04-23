import type { Metadata } from "next";
import { ProfitCalculatorClient } from "@/components/profit/profit-calculator-client";

export const metadata: Metadata = {
  title: "利润计算",
  description: "售价、佣金、FBA 等费用与 ROI 可视化。",
};

export default function ProfitPage() {
  return <ProfitCalculatorClient />;
}
