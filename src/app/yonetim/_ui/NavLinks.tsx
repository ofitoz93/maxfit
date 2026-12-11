"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/yonetim", label: "Özet" },
  { href: "/yonetim/urunler", label: "Ürünler" },
  { href: "/yonetim/fiyatlar", label: "Seçenekler & Fiyatlar" },
  { href: "/yonetim/kategoriler", label: "Kategoriler" },
  { href: "/yonetim/talepler", label: "Talepler" },
  { href: "/yonetim/bayiler", label: "Bayiler & Gruplar" },
  { href: "/yonetim/ayarlar", label: "İletişim & İçerik" },
];

export function NavLinks({ newCount }: { newCount: number }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-2 pb-2 lg:block lg:space-y-0.5 lg:px-3">
      {LINKS.map((l) => {
        const active = l.href === "/yonetim" ? path === l.href : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap ${active ? "bg-orange font-bold text-ink" : "text-white/80 hover:bg-white/10"}`}
          >
            {l.label}
            {l.href === "/yonetim/talepler" && newCount > 0 && (
              <span className={`rounded-full px-1.5 text-xs font-bold ${active ? "bg-ink text-white" : "bg-orange text-ink"}`}>{newCount}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
