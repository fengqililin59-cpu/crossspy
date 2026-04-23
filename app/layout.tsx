import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (raw) {
    try {
      return new URL(raw);
    } catch {
      /* ignore */
    }
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: "CrossSpy",
    template: "%s · CrossSpy",
  },
  description:
    "CrossSpy 是面向跨境电商卖家的智能选品与运营助手，集成爆品雷达、AI Listing、竞品监控与利润计算。",
  keywords: [
    "CrossSpy",
    "跨境电商",
    "选品",
    "Amazon",
    "AI Listing",
    "竞品分析",
    "利润计算",
  ],
  openGraph: {
    title: "CrossSpy",
    description: "跨境电商智能选品与运营助手",
    siteName: "CrossSpy",
    locale: "zh_CN",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={cn(inter.variable)}>
      <body className="min-h-screen font-sans antialiased">
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}
