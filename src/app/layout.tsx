import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prostuti — পড়াশোনায় প্রতিদিন এক ধাপ এগিয়ে",
  description: "বাংলায় স্মার্ট পড়াশোনা, পরিকল্পিত প্রস্তুতি ও আত্মবিশ্বাসী ভবিষ্যৎ।",
  manifest: "/manifest.webmanifest"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
