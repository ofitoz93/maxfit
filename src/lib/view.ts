import { pick, type Locale } from "@/i18n/config";
import { fold } from "./text";
import { mainImage } from "./localized";
import type { Category, Product } from "./types";

/** Ürün listesi/arama için tarayıcıya gönderilen hafif ürün özeti (fiyat İÇERMEZ). */
export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  /** İngilizce ad (kartlarda her zaman altta gösterilir) */
  nameEn: string;
  /** Türkçe ad: üstteki ad İngilizceye düştüğünde (çeviri onaysız) altta gösterilir */
  nameTr: string;
  category: string;
  categoryName: string;
  sizes: string[];
  image: string | null;
  search: string;
  variants: { id: string; name: string; size: string }[];
};

export function toCard(p: Product, locale: Locale, cats: Category[]): ProductCardData {
  const cat = cats.find((c) => c.slug === p.kategori);
  const name = pick(p.ad, locale);
  const sizes = [...new Set(p.varyantlar.map((v) => v.olcu))];
  return {
    id: p.id,
    slug: p.slug,
    name,
    nameEn: p.ad.en || name,
    nameTr: p.ad.tr,
    category: p.kategori,
    categoryName: cat ? pick(cat.ad, locale) : p.kategori,
    sizes,
    image: mainImage(p, locale),
    variants: p.varyantlar.map((v) => ({ id: v.id, name: v.ad, size: [v.olcu, v.ozellik].filter(Boolean).join(" – ") })),
    // Arama: tüm dillerdeki adlar + diğer adlar + varyant adları + açıklama
    search: fold(
      [
        p.ad.tr,
        p.ad.en,
        p.ad.ar,
        p.ad.ru,
        ...p.digerAdlar,
        ...p.varyantlar.map((v) => `${v.ad} ${v.olcu}`),
        pick(p.aciklama, locale),
        cat ? pick(cat.ad, locale) : "",
      ]
        .filter(Boolean)
        .join(" "),
    ),
  };
}
