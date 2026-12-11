import Link from "next/link";
import { list } from "@/lib/db";
import { DataGrid, type GridCol, type GridRow } from "../../_ui/DataGrid";
import { saveProductCells } from "../../actions";

export const metadata = { title: "Ürünler" };

const CEVIRI = [
  { value: "yok", label: "Yok" },
  { value: "taslak", label: "Taslak (onay bekliyor)" },
  { value: "onayli", label: "Onaylı" },
];

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f } = await searchParams;
  const [products, cats] = await Promise.all([list("products"), list("categories")]);
  const catOpts = cats.sort((a, b) => a.sira - b.sira).map((c) => ({ value: c.slug, label: c.ad.tr }));
  const cols: GridCol[] = [
    { key: "gorsel", label: "Görsel", type: "image", width: 56 },
    { key: "ad.tr", label: "Ad (TR)", type: "text", width: 260, sticky: true },
    { key: "ad.en", label: "Ad (EN)", type: "text", width: 240 },
    { key: "ad.ar", label: "Ad (AR)", type: "text", width: 200 },
    { key: "ad.ru", label: "Ad (RU)", type: "text", width: 200 },
    { key: "kategori", label: "Kategori", type: "select", options: catOpts, width: 150, bulk: true },
    { key: "sira", label: "Sıra", type: "number", width: 70, bulk: true },
    { key: "aktif", label: "Sitede", type: "checkbox", width: 60, bulk: true },
    { key: "kontrolGerekli", label: "Kontrol", type: "checkbox", width: 64, bulk: true },
    { key: "ceviri.ar", label: "AR çeviri", type: "select", options: CEVIRI, width: 150, bulk: true },
    { key: "ceviri.ru", label: "RU çeviri", type: "select", options: CEVIRI, width: 150, bulk: true },
    { key: "aciklama.tr", label: "Açıklama (TR)", type: "longtext", width: 360 },
    { key: "aciklama.en", label: "Açıklama (EN)", type: "longtext", width: 360 },
    { key: "varyant", label: "Seçenek", type: "readonly", width: 70 },
  ];
  const rows: GridRow[] = products
    .sort((a, b) => (cats.find((c) => c.slug === a.kategori)?.sira ?? 0) - (cats.find((c) => c.slug === b.kategori)?.sira ?? 0) || a.sira - b.sira)
    .map((p) => ({
      id: p.id,
      group: p.kategori,
      link: `/yonetim/urunler/${encodeURIComponent(p.id)}`,
      sub: [p.slug, p.notlar.length ? `⚠ ${p.notlar.length} not` : ""].filter(Boolean).join(" · "),
      search: [p.ad.tr, p.ad.en, p.slug, ...p.varyantlar.map((v) => `${v.olcu} ${v.urunKodu ?? ""} ${v.barkod ?? ""}`), ...p.digerAdlar].join(" "),
      flags: [
        p.kontrolGerekli ? "kontrol" : "",
        p.ceviri.ar === "taslak" || p.ceviri.ru === "taslak" ? "ceviri" : "",
        p.aktif ? "" : "pasif",
        p.gorsel.kaynak === "katalog-stok" ? "stok" : "",
        p.belgeler.sds || p.belgeler.tds ? "" : "belgesiz",
      ].filter(Boolean),
      values: {
        gorsel: p.gorsel.ana,
        "ad.tr": p.ad.tr,
        "ad.en": p.ad.en ?? "",
        "ad.ar": p.ad.ar ?? "",
        "ad.ru": p.ad.ru ?? "",
        kategori: p.kategori,
        sira: p.sira,
        aktif: p.aktif,
        kontrolGerekli: p.kontrolGerekli,
        "ceviri.ar": p.ceviri.ar,
        "ceviri.ru": p.ceviri.ru,
        "aciklama.tr": p.aciklama.tr,
        "aciklama.en": p.aciklama.en ?? "",
        varyant: p.varyantlar.length,
      },
    }));
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Ürünler</h1>
        <Link href="/yonetim/urunler/yeni" className="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white hover:bg-ink-3">
          + Yeni ürün
        </Link>
      </div>
      <p className="mb-2 text-sm text-steel">
        Hücreye tıklayıp yazın. Seçenek, fiyat, koli ve barkodlar için “Seçenekler & Fiyatlar” sayfasını kullanın. Görsel, belge, renk ve notlar için satırdaki “Düzenle”ye tıklayın.
      </p>
      <DataGrid
        key={f ?? "all"}
        cols={cols}
        rows={rows}
        save={saveProductCells}
        initialFlag={f === "kontrol" || f === "ceviri" ? f : ""}
        groups={catOpts}
        flagFilters={[
          { id: "kontrol", label: "Kontrol gerekli (katalog tutarsızlığı)" },
          { id: "ceviri", label: "Çeviri onayı bekleyen" },
          { id: "pasif", label: "Sitede gizli" },
          { id: "stok", label: "Katalog/stok görseli kullanan" },
          { id: "belgesiz", label: "SDS/TDS eklenmemiş" },
        ]}
      />
    </div>
  );
}
