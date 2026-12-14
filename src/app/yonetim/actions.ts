"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import * as db from "@/lib/db";
import { adminLogin, endSession, hashPassword, isAdmin } from "@/lib/auth";
import { invalidateCatalog } from "@/lib/data";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { slugify } from "@/lib/text";
import type { Category, Dealer, DealerGroup, InboundRequest, Product, Settings, Variant } from "@/lib/types";
import type { Patch, SaveResult } from "./_ui/DataGrid";

async function guard() {
  if (!(await isAdmin())) throw new Error("Oturum süresi doldu. Lütfen tekrar giriş yapın.");
}
const now = () => new Date().toISOString();

/* ---------------- Oturum ---------------- */
export async function loginAction(input: { email: string; password: string }) {
  return adminLogin(String(input.email ?? ""), String(input.password ?? ""));
}
export async function logoutAction() {
  await endSession("admin");
  redirect("/yonetim/giris");
}

/* ---------------- Yardımcılar ---------------- */
function toNum(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(",", "."));
  if (Number.isNaN(n)) throw new Error(`Geçersiz sayı: ${v}`);
  return n;
}
function toStr(v: unknown, max = 5000) {
  return String(v ?? "").slice(0, max);
}
function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const parts = path.split(".");
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    o[parts[i]] = { ...((o[parts[i]] as Record<string, unknown>) ?? {}) };
    o = o[parts[i]] as Record<string, unknown>;
  }
  o[parts[parts.length - 1]] = value;
}

/* ---------------- Ürün tablosu (hücre ve toplu düzenleme) ---------------- */
const PRODUCT_FIELDS: Record<string, (v: unknown) => unknown> = {
  "ad.tr": (v) => toStr(v, 200).trim(),
  "ad.en": (v) => toStr(v, 200).trim(),
  "ad.ar": (v) => toStr(v, 200).trim(),
  "ad.ru": (v) => toStr(v, 200).trim(),
  "aciklama.tr": (v) => toStr(v).trim(),
  "aciklama.en": (v) => toStr(v).trim(),
  "aciklama.ar": (v) => toStr(v).trim(),
  "aciklama.ru": (v) => toStr(v).trim(),
  kategori: (v) => toStr(v, 80),
  sira: (v) => toNum(v) ?? 0,
  aktif: (v) => v === true || v === "true",
  kontrolGerekli: (v) => v === true || v === "true",
  "ceviri.ar": (v) => z.enum(["yok", "taslak", "onayli"]).parse(v),
  "ceviri.ru": (v) => z.enum(["yok", "taslak", "onayli"]).parse(v),
};

export async function saveProductCells(patches: Patch[]): Promise<SaveResult> {
  await guard();
  try {
    const byId = new Map<string, Product>();
    for (const p of patches) {
      const conv = PRODUCT_FIELDS[p.key];
      if (!conv) throw new Error(`Bu alan tablodan düzenlenemez: ${p.key}`);
      const prod = byId.get(p.id) ?? (await db.get("products", p.id));
      if (!prod) throw new Error(`Ürün bulunamadı: ${p.id}`);
      const copy = structuredClone(prod) as unknown as Record<string, unknown>;
      setPath(copy, p.key, conv(p.value));
      byId.set(p.id, copy as unknown as Product);
    }
    for (const p of byId.values()) if (!p.ad.tr) throw new Error("Türkçe ürün adı boş bırakılamaz.");
    await db.putMany(
      "products",
      [...byId.values()].map((p) => ({ id: p.id, data: { ...p, guncelleme: now() } })),
    );
    invalidateCatalog();
    return { ok: true, count: byId.size };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/* ---------------- Varyant / fiyat tablosu ---------------- */
const VARIANT_FIELDS: Record<string, (v: unknown) => unknown> = {
  ad: (v) => toStr(v, 200).trim(),
  olcu: (v) => toStr(v, 60).trim(),
  ozellik: (v) => toStr(v, 120).trim() || null,
  koliAdet: (v) => {
    const n = toNum(v);
    return n == null ? null : Math.round(n);
  },
  koliBirim: (v) => z.enum(["adet", "paket", "set"]).parse(v),
  urunKodu: (v) => toStr(v, 80).trim() || null,
  barkod: (v) => toStr(v, 40).trim() || null,
  fiyat: (v) => {
    const n = toNum(v);
    if (n != null && n < 0) throw new Error("Fiyat negatif olamaz.");
    return n;
  },
};

export async function saveVariantCells(patches: Patch[]): Promise<SaveResult> {
  await guard();
  try {
    const byId = new Map<string, Product>();
    for (const p of patches) {
      const conv = VARIANT_FIELDS[p.key];
      if (!conv) throw new Error(`Bu alan düzenlenemez: ${p.key}`);
      const [pid, vid] = p.id.split("|");
      const prod = byId.get(pid) ?? structuredClone(await db.get("products", pid));
      if (!prod) throw new Error(`Ürün bulunamadı: ${pid}`);
      const v = prod.varyantlar.find((x) => x.id === vid);
      if (!v) throw new Error(`Seçenek bulunamadı: ${vid}`);
      (v as Record<string, unknown>)[p.key] = conv(p.value);
      byId.set(pid, prod);
    }
    await db.putMany(
      "products",
      [...byId.values()].map((p) => ({ id: p.id, data: { ...p, guncelleme: now() } })),
    );
    invalidateCatalog();
    return { ok: true, count: patches.length };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/* ---------------- Ürün formu ---------------- */
const l10n = z.object({ tr: z.string().max(5000), en: z.string().max(5000).optional(), ar: z.string().max(5000).optional(), ru: z.string().max(5000).optional() });
const variantSchema = z.object({
  id: z.string().max(120),
  ad: z.string().max(200),
  olcu: z.string().max(60),
  ozellik: z.string().max(120).nullable(),
  koliAdet: z.number().int().nullable(),
  koliBirim: z.enum(["adet", "paket", "set"]),
  urunKodu: z.string().max(80).nullable(),
  barkod: z.string().max(40).nullable(),
  fiyat: z.number().min(0).nullable(),
});
const productSchema = z.object({
  id: z.string().max(120),
  slug: z.string().max(120),
  kategori: z.string().max(80),
  sira: z.number(),
  aktif: z.boolean(),
  ad: l10n,
  aciklama: l10n,
  digerAdlar: z.array(z.string().max(200)).max(20),
  ceviri: z.object({ ar: z.enum(["yok", "taslak", "onayli"]), ru: z.enum(["yok", "taslak", "onayli"]) }),
  varyantlar: z.array(variantSchema).min(1).max(100),
  renkler: z.array(z.object({ grup: z.string(), kod: z.string().nullable(), ad: z.string(), renk: z.string().nullable() })).max(300),
  gorsel: z.object({
    ana: z.string().max(500).nullable(),
    galeri: z.array(z.object({ src: z.string().max(500), alt: z.string().max(200).optional() })).max(40),
    kaynak: z.enum(["katalog-stok", "gercek"]),
  }),
  belgeler: z.object({ sds: z.string().max(500).nullable(), tds: z.string().max(500).nullable() }),
  katalogSayfasi: z.number().int().nullable(),
  kontrolGerekli: z.boolean(),
  notlar: z.array(z.string().max(2000)).max(50),
});

export async function saveProduct(input: unknown, isNew: boolean): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  await guard();
  const r = productSchema.safeParse(input);
  if (!r.success) return { ok: false, error: "Eksik veya hatalı alan: " + r.error.issues.map((i) => i.path.join(".")).join(", ") };
  const p = r.data;
  if (!p.ad.tr.trim()) return { ok: false, error: "Türkçe ürün adı zorunludur." };
  const slug = slugify(p.slug || p.ad.tr);
  if (!slug) return { ok: false, error: "Adres (slug) oluşturulamadı." };
  const all = await db.list("products");
  if (all.some((x) => x.slug === slug && x.id !== p.id)) return { ok: false, error: `“${slug}” adresi başka bir üründe kullanılıyor.` };
  const id = isNew ? slug : p.id;
  if (isNew && all.some((x) => x.id === id)) return { ok: false, error: "Bu ürün zaten var." };
  const varyantlar: Variant[] = p.varyantlar.map((v, i) => ({ ...v, id: v.id && !v.id.startsWith("new-") ? v.id : `${id}-${Date.now().toString(36)}-${i}` }));
  const product: Product = { ...p, id, slug, varyantlar, guncelleme: now() };
  await db.put("products", id, product);
  invalidateCatalog();
  return { ok: true, id };
}

export async function deleteProduct(id: string) {
  await guard();
  await db.remove("products", id);
  invalidateCatalog();
  redirect("/yonetim/urunler");
}

/* ---------------- Dosya yükleme ---------------- */
const ALLOWED: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/avif": "avif",
  "application/pdf": "pdf",
};
export async function uploadAsset(fd: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await guard();
  const f = fd.get("file");
  const folder = String(fd.get("folder") ?? "genel").replace(/[^a-z0-9-]/gi, "");
  if (!(f instanceof File)) return { ok: false, error: "Dosya seçilmedi." };
  const ext = ALLOWED[f.type];
  if (!ext) return { ok: false, error: "Yalnızca WebP, PNG, JPG, AVIF veya PDF yüklenebilir." };
  if (f.size > 10 * 1024 * 1024) return { ok: false, error: "Dosya 10 MB'dan büyük olamaz." };
  const base = slugify(f.name.replace(/\.[^.]+$/, "")) || "dosya";
  const url = await db.uploadFile(`${folder}/${base}-${Date.now().toString(36)}.${ext}`, new Uint8Array(await f.arrayBuffer()), f.type);
  return { ok: true, url };
}

/* ---------------- Kategoriler ---------------- */
export async function saveCategoryCells(patches: Patch[]): Promise<SaveResult> {
  await guard();
  try {
    const byId = new Map<string, Category>();
    for (const p of patches) {
      if (!/^(ad|aciklama)\.(tr|en|ar|ru)$|^sira$/.test(p.key)) throw new Error(`Bu alan düzenlenemez: ${p.key}`);
      const c = byId.get(p.id) ?? structuredClone(await db.get("categories", p.id));
      if (!c) throw new Error(`Kategori bulunamadı: ${p.id}`);
      setPath(c as unknown as Record<string, unknown>, p.key, p.key === "sira" ? (toNum(p.value) ?? 0) : toStr(p.value).trim());
      if (!c.ad.tr) throw new Error("Türkçe kategori adı boş olamaz.");
      byId.set(p.id, c);
    }
    await db.putMany(
      "categories",
      [...byId.values()].map((c) => ({ id: c.slug, data: c })),
    );
    invalidateCatalog();
    return { ok: true, count: byId.size };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function addCategory(name: string) {
  await guard();
  const slug = slugify(name);
  if (!slug) return { ok: false as const, error: "Geçersiz ad." };
  if (await db.get("categories", slug)) return { ok: false as const, error: "Bu kategori zaten var." };
  const cats = await db.list("categories");
  await db.put("categories", slug, { slug, ad: { tr: name.trim() }, aciklama: { tr: "" }, sira: Math.max(0, ...cats.map((c) => c.sira)) + 1 });
  invalidateCatalog();
  return { ok: true as const };
}

/* ---------------- Ayarlar ve içerik ---------------- */
export async function saveSettings(input: Settings) {
  await guard();
  const s: Settings = { ...DEFAULT_SETTINGS, ...input };
  // Basit doğrulama
  for (const [k, v] of Object.entries(s.sosyal)) if (v && !/^https:\/\//.test(v)) return { ok: false as const, error: `${k} adresi https:// ile başlamalı.` };
  if (s.eposta && !z.string().email().safeParse(s.eposta).success) return { ok: false as const, error: "Genel e-posta adresi geçersiz." };
  if (s.bildirimEposta && !s.bildirimEposta.split(",").every((e) => z.string().email().safeParse(e.trim()).success))
    return { ok: false as const, error: "Bildirim e-posta adresi geçersiz." };
  await db.put("settings", "site", s);
  invalidateCatalog();
  return { ok: true as const };
}

/* ---------------- Talepler ---------------- */
export async function updateRequest(id: string, patch: { durum?: InboundRequest["durum"]; adminNot?: string }) {
  await guard();
  const r = await db.get("requests", id);
  if (!r) return;
  await db.put("requests", id, {
    ...r,
    ...(patch.durum && ["yeni", "gorusuldu", "kapandi"].includes(patch.durum) ? { durum: patch.durum } : {}),
    ...(typeof patch.adminNot === "string" ? { adminNot: patch.adminNot.slice(0, 4000) } : {}),
  });
  revalidatePath("/yonetim", "layout");
}

/* ---------------- Bayiler ve gruplar ---------------- */
const dealerSchema = z.object({
  id: z.string().max(80).optional(),
  firma: z.string().trim().min(2).max(160),
  yetkili: z.string().trim().max(120).default(""),
  eposta: z.string().trim().toLowerCase().email().max(160),
  telefon: z.string().trim().max(40).default(""),
  sehir: z.string().trim().max(120).default(""),
  grupId: z.string().max(80).default(""),
  durum: z.enum(["aktif", "pasif"]),
  sifre: z.string().max(200).optional(),
});

export async function saveDealer(input: unknown) {
  await guard();
  const r = dealerSchema.safeParse(input);
  if (!r.success) return { ok: false as const, error: "Eksik/hatalı: " + r.error.issues.map((i) => i.path.join(".")).join(", ") };
  const d = r.data;
  const all = await db.list("dealers");
  if (all.some((x) => x.eposta === d.eposta && x.id !== d.id)) return { ok: false as const, error: "Bu e-posta başka bir bayide kayıtlı." };
  const existing = d.id ? all.find((x) => x.id === d.id) : undefined;
  if (!existing && (!d.sifre || d.sifre.length < 8)) return { ok: false as const, error: "Yeni bayi için en az 8 karakterli şifre belirleyin." };
  if (d.sifre && d.sifre.length < 8) return { ok: false as const, error: "Şifre en az 8 karakter olmalı." };
  const id = existing?.id ?? `${slugify(d.firma).slice(0, 40)}-${Date.now().toString(36)}`;
  const dealer: Dealer = {
    id,
    firma: d.firma,
    yetkili: d.yetkili,
    eposta: d.eposta,
    telefon: d.telefon,
    sehir: d.sehir,
    grupId: d.grupId,
    durum: d.durum,
    sifreHash: d.sifre ? await hashPassword(d.sifre) : existing!.sifreHash,
    olusturma: existing?.olusturma ?? now(),
  };
  await db.put("dealers", id, dealer);
  revalidatePath("/yonetim/bayiler");
  return { ok: true as const };
}

export async function deleteDealer(id: string) {
  await guard();
  await db.remove("dealers", id);
  revalidatePath("/yonetim/bayiler");
}

export async function saveGroups(groups: DealerGroup[]) {
  await guard();
  const clean = groups
    .map((g) => ({ id: g.id || slugify(g.ad), ad: String(g.ad).trim().slice(0, 80), iskonto: Math.min(100, Math.max(0, Number(g.iskonto) || 0)) }))
    .filter((g) => g.ad && g.id);
  const existing = await db.list("dealerGroups");
  for (const g of existing) if (!clean.some((c) => c.id === g.id)) await db.remove("dealerGroups", g.id);
  await db.putMany(
    "dealerGroups",
    clean.map((g) => ({ id: g.id, data: g })),
  );
  revalidatePath("/yonetim/bayiler");
  return { ok: true as const };
}

/* ---------------- Önbellek ---------------- */
export async function refreshSite() {
  await guard();
  invalidateCatalog();
}

/* ---------------- İlk veri yüklemesi ---------------- */
/** Boş veritabanına katalog verisini yazar; dolu koleksiyonlara dokunmaz. */
export async function loadCatalog() {
  await guard();
  if (!db.isSupabase()) return;
  for (const col of ["products", "categories", "settings", "dealerGroups"] as const) {
    if ((await db.list(col)).length) continue;
    await db.putMany(
      col,
      Object.entries(db.SNAPSHOT[col]).map(([id, data]) => ({ id, data })),
    );
  }
  invalidateCatalog();
}
