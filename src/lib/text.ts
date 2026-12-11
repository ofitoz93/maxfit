/** Türkçe kurallarına uygun büyük/küçük harf dönüşümü ve arama normalizasyonu. */

export const trUpper = (s: string) => s.toLocaleUpperCase("tr-TR");
export const trLower = (s: string) => s.toLocaleLowerCase("tr-TR");

/** "FREN BALATA TEMİZLEME SPREYİ" -> "Fren Balata Temizleme Spreyi" (Türkçe i/İ korunur). */
export function trTitle(s: string) {
  return trLower(s).replace(/(^|[\s(/–-])(\p{L})/gu, (_, sep: string, ch: string) => sep + trUpper(ch));
}

const FOLD: Record<string, string> = { ı: "i", İ: "i", I: "i", ş: "s", ğ: "g", ü: "u", ö: "o", ç: "c", â: "a", î: "i", û: "u", ё: "е" };

/** Aramada "fren balata", "FREN BALATA", "fren bal" ve "sizinti" (ı yerine i) eşleşsin diye. */
export function fold(s: string) {
  return trLower(s)
    .replace(/[ıİIşğüöçâîûё]/g, (c) => FOLD[c] ?? c)
    .normalize("NFKD")
    .replace(/[̀-ًͯ-ٟ]/g, "")
    .replace(/[×x]/g, "x")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(s: string) {
  return fold(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatPrice(n: number | null | undefined, currency = "TRY", locale = "tr-TR") {
  if (n == null || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }).format(n);
}
