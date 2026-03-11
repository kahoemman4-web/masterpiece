import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import { Providers } from "./providers";
import { Header } from "@/components/layout/Header";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-sans-value",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Masterpiece – 生涯の最高傑作を、ここに。",
    template: "%s | Masterpiece",
  },
  description:
    "あなたの「生涯の最高傑作」を1作品だけ掲載できる小説サイト。多作品を並べる従来のサイトとは異なり、作家の代表作をトロフィーのように展示します。",
  keywords: ["小説", "最高傑作", "作品", "創作", "小説投稿"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={`${notoSansJP.variable} font-sans antialiased`}>
        <Providers>
          <Header />
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
