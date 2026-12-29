import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "すくすくログ", description: "毎日のお世話の記録" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
