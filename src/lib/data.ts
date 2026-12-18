import "server-only";
import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import * as db from "./db";
import type { Category, Product, Settings } from "./types";
import { DEFAULT_SETTINGS } from "./defaults";

/** Herkese açık sayfaların okuduğu, önbelleğe alınmış veriler. Panel kaydında temizlenir. */

const TAG = "catalog";
// Vercel veri önbelleği yayınlar arasında kalıcıdır; her yeni yayın kendi anahtarını kullanır.
const BUILD = process.env.VERCEL_DEPLOYMENT_ID ?? "local";

export const getProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const all = await db.list("products");
    return all
      .filter((p) => p.aktif)
      .map(hideUnapproved)
      .sort((a, b) => a.sira - b.sira);
  },
  ["products-v4", BUILD],
  { tags: [TAG] },
);

/**
 * Onaylanmamış (taslak) AR/RU ürün AÇIKLAMALARI sitede gösterilmez; yerine İngilizce metin çıkar.
 * Ürün ADLARI taslak olsa da gösterilir (kutu görselindeki yazıyla tutarlı olsun diye).
 */
function hideUnapproved(p: Product): Product {
  const out = { ...p, ad: { ...p.ad }, aciklama: { ...p.aciklama } };
  for (const l of ["ar", "ru"] as const) {
    if (p.ceviri[l] !== "onayli") {
      delete out.aciklama[l];
    }
  }
  return out;
}

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => (await db.list("categories")).sort((a, b) => a.sira - b.sira),
  ["categories-v4", BUILD],
  { tags: [TAG] },
);

export const getSettings = unstable_cache(
  async (): Promise<Settings> => ({ ...DEFAULT_SETTINGS, ...((await db.get("settings", "site")) ?? {}) }),
  ["settings-v4", BUILD],
  { tags: [TAG] },
);

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

/** Panelde değişiklik sonrası tüm sitenin önbelleğini yeniler. */
export function invalidateCatalog() {
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/", "layout");
}
