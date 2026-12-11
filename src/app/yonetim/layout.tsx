import type { Metadata } from "next";
import { Inter, Kanit } from "next/font/google";
import "../globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const kanit = Kanit({ subsets: ["latin", "latin-ext"], weight: ["800"], style: ["italic"], variable: "--font-kanit", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Yönetim Paneli", template: "%s · MAX-FİT Yönetim" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${inter.variable} ${kanit.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
