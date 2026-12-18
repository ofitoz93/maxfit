import map from "./localized-images.json";
import type { Locale } from "@/i18n/config";
import type { Product } from "./types";

type Entry = { base: string; ar?: string; ru?: string };
const MAP = map as Record<string, Entry>;

/**
 * Ürünün ana görseli, sayfa diline göre. Etiketi o dile çevrilmiş görsel varsa (Arapça/Rusça)
 * ve panelde ana görsel değiştirilmemişse onu verir; yoksa özgün görseli.
 * Görseller scripts/relabel-images.py ile üretilir.
 */
export function mainImage(p: Pick<Product, "slug" | "gorsel">, locale: Locale): string | null {
  const base = p.gorsel.ana;
  if (!base || (locale !== "ar" && locale !== "ru")) return base;
  const e = MAP[p.slug];
  return e && e.base === base && e[locale] ? e[locale]! : base;
}
