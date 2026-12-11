/**
 * İlk veri yüklemesi: seed/*.json -> veritabanı (Supabase veya yerel .data/).
 *
 *   npm run seed              -> yalnızca BOŞ koleksiyonları doldurur (panelde yaptığınız değişiklikleri ezmez)
 *   npm run seed -- --force   -> ürünleri, kategorileri ve ayarları katalogdan YENİDEN yazar (dikkat!)
 *
 * .env.local içinde NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY varsa Supabase'e yazar.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FORCE = process.argv.includes("--force");

// .env.local'ı oku (Next dışında çalıştığımız için)
for (const f of [".env.local", ".env"]) {
  const p = path.join(ROOT, f);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const readJson = (f) => JSON.parse(readFileSync(path.join(ROOT, "seed", f), "utf8"));
const catalog = readJson("products.json");
const pages = readJson("page_content.json");
const tr8n = existsSync(path.join(ROOT, "seed", "translations.json")) ? readJson("translations.json") : { urunler: {}, kategoriler: {}, sayfalar: {} };
const now = new Date().toISOString();

/* ---------- Dönüşüm: katalog verisi -> site belgeleri ---------- */
const RESOLVED = {
  // Sizin kararınız: iki ad da görünsün
  "radyator-sizinti-onleyici": (p) => {
    p.digerAdlar = ["Radyatör Çatlak Giderici"];
    p.notlar = p.notlar.filter((n) => !n.startsWith("Başlık 'Radyatör"));
  },
  // Sizin kararınız: 5234 -> 5324
  "endustriyel-el-temizleme-kremi": (p) => {
    p.aciklama.tr = p.aciklama.tr.replace("5234 sayılı", "5324 sayılı");
    p.aciklama.en = p.aciklama.en.replace("No. 5234", "No. 5324");
    p.notlar = p.notlar.filter((n) => !n.includes("5234"));
  },
  // Sizin kararınız: çelişkili renk listeleri gösterilmez
  "metalik-sprey-boya": (p) => (p.renkler = []),
  "efekt-sprey-boya": (p) => (p.renkler = []),
};

const products = catalog.urunler.map((u) => {
  const t = tr8n.urunler[u.slug] ?? {};
  const p = {
    id: u.slug,
    slug: u.slug,
    kategori: u.kategori,
    sira: u.sira,
    aktif: true,
    ad: { tr: u.ad.tr, en: u.ad.en, ...(t.ad ?? {}) },
    aciklama: { tr: u.aciklama.tr, en: u.aciklama.en, ...(t.aciklama ?? {}) },
    digerAdlar: [],
    ceviri: { ar: t.ad?.ar ? "taslak" : "yok", ru: t.ad?.ru ? "taslak" : "yok" },
    varyantlar: u.varyantlar.map((v, i) => ({
      id: `${u.slug}-${i + 1}`,
      ad: v.ad,
      olcu: v.olcu,
      ozellik: v.ozellik ?? null,
      koliAdet: v.koliAdet ?? null,
      koliBirim: v.koliBirim ?? "adet",
      urunKodu: null,
      barkod: null,
      fiyat: null,
    })),
    renkler: u.renkler ?? [],
    gorsel: {
      ana: u.gorsel.ana,
      galeri: (u.gorsel.galeri ?? []).map((g) => ({ src: g.src, alt: g.alt?.tr })),
      kaynak: "katalog-stok",
    },
    belgeler: { sds: null, tds: null },
    katalogSayfasi: u.katalogSayfasi,
    kontrolGerekli: false,
    notlar: [...(u.notlar ?? [])],
    guncelleme: now,
  };
  RESOLVED[u.slug]?.(p);
  p.kontrolGerekli = p.notlar.length > 0;
  return p;
});

const categories = catalog.kategoriler.map((c) => ({
  slug: c.slug,
  ad: { ...c.ad, ...(tr8n.kategoriler[c.slug]?.ad ?? {}) },
  aciklama: { tr: "", ...(tr8n.kategoriler[c.slug]?.aciklama ?? {}) },
  sira: c.sira,
}));

const s = tr8n.sayfalar ?? {};
const settings = {
  telefon: catalog.marka.telefon,
  adres: catalog.marka.adres,
  eposta: "",
  bildirimEposta: "",
  whatsapp: "",
  sosyal: { instagram: "", facebook: "", linkedin: "", youtube: "", x: "" },
  unvan: "",
  haritaSorgu: "İstasyon Mah. Yarış Çıkmazı Sk. No:1 İSTİM B Blok Tuzla İstanbul",
  paraBirimi: "TRY",
  hakkimizda: { tr: pages.hakkimizda.tr, en: pages.hakkimizda.en, ...(s.hakkimizda ?? {}) },
  fasonBaslik: {
    tr: pages.fason.tr.baslik,
    en: pages.fason.en.baslik,
    ru: pages.fason.ru.baslik,
    ...(s.fasonBaslik ?? {}),
  },
  fasonMetin: {
    tr: pages.fason.tr.metin,
    en: pages.fason.en.metin,
    ru: pages.fason.ru.metin,
    ...(s.fasonMetin ?? {}),
  },
  sss: s.sss ?? [],
  katalogPdf: "/katalog/max-fit-urun-katalogu.pdf",
};

const dealerGroups = [
  { id: "standart", ad: "Standart Bayi", iskonto: 0 },
  { id: "a-grubu", ad: "A Grubu", iskonto: 0 },
  { id: "ihracat", ad: "İhracat", iskonto: 0 },
];

/* ---------- Yazma ---------- */
const useSupabase = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
const sb = useSupabase
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
  : null;

async function count(col) {
  if (sb) {
    const { count: n, error } = await sb.from("documents").select("id", { count: "exact", head: true }).eq("collection", col);
    if (error) throw new Error(`${col}: ${error.message} (supabase/schema.sql çalıştırıldı mı?)`);
    return n ?? 0;
  }
  const f = path.join(ROOT, ".data", `${col}.json`);
  return existsSync(f) ? Object.keys(JSON.parse(readFileSync(f, "utf8"))).length : 0;
}

async function write(col, rows, { force }) {
  const n = await count(col);
  if (n > 0 && !force) {
    console.log(`- ${col}: ${n} kayıt var, atlandı (üzerine yazmak için --force)`);
    return;
  }
  if (sb) {
    const payload = rows.map((r) => ({ collection: col, id: r.id, data: r.data, updated_at: now }));
    for (let i = 0; i < payload.length; i += 200) {
      const { error } = await sb.from("documents").upsert(payload.slice(i, i + 200), { onConflict: "collection,id" });
      if (error) throw new Error(`${col}: ${error.message}`);
    }
  } else {
    mkdirSync(path.join(ROOT, ".data"), { recursive: true });
    const f = path.join(ROOT, ".data", `${col}.json`);
    const existing = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
    for (const r of rows) existing[r.id] = r.data;
    writeFileSync(f, JSON.stringify(existing, null, 2));
  }
  console.log(`✓ ${col}: ${rows.length} kayıt yazıldı`);
}

console.log(`Hedef: ${useSupabase ? "Supabase" : "yerel .data/ klasörü"}${FORCE ? " (--force)" : ""}`);
await write("products", products.map((p) => ({ id: p.id, data: p })), { force: FORCE });
await write("categories", categories.map((c) => ({ id: c.slug, data: c })), { force: FORCE });
await write("settings", [{ id: "site", data: settings }], { force: FORCE });
await write("dealerGroups", dealerGroups.map((g) => ({ id: g.id, data: g })), { force: false });
console.log(
  `Bitti. ${products.length} ürün, ${products.reduce((a, p) => a + p.varyantlar.length, 0)} varyant, ` +
    `${products.filter((p) => p.kontrolGerekli).length} ürün "kontrol gerekli".`,
);
