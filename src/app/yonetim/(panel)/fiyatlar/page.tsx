import { list } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { DataGrid, type GridCol, type GridRow } from "../../_ui/DataGrid";
import { saveVariantCells } from "../../actions";

export const metadata = { title: "Seçenekler & Fiyatlar" };

export default async function PricesAdmin() {
  const [products, cats, settings] = await Promise.all([list("products"), list("categories"), getSettings()]);
  const catOpts = cats.sort((a, b) => a.sira - b.sira).map((c) => ({ value: c.slug, label: c.ad.tr }));
  const cols: GridCol[] = [
    { key: "urun", label: "Ürün", type: "readonly", width: 240, sticky: true },
    { key: "olcu", label: "Hacim / Ölçü", type: "text", width: 110 },
    { key: "ozellik", label: "Ek özellik", type: "text", width: 110 },
    { key: "ad", label: "Tablodaki ad", type: "text", width: 260 },
    { key: "koliAdet", label: "Koli içi", type: "number", width: 80, bulk: true },
    {
      key: "koliBirim",
      label: "Birim",
      type: "select",
      width: 90,
      bulk: true,
      options: [
        { value: "adet", label: "adet" },
        { value: "paket", label: "paket" },
        { value: "set", label: "set" },
      ],
    },
    { key: "urunKodu", label: "Ürün kodu", type: "text", width: 120, bulk: true },
    { key: "barkod", label: "Barkod", type: "text", width: 140 },
    { key: "fiyat", label: `Liste fiyatı (${settings.paraBirimi}, KDV hariç)`, type: "number", width: 150, bulk: true },
  ];
  const rows: GridRow[] = products
    .sort((a, b) => (cats.find((c) => c.slug === a.kategori)?.sira ?? 0) - (cats.find((c) => c.slug === b.kategori)?.sira ?? 0) || a.sira - b.sira)
    .flatMap((p) =>
      p.varyantlar.map((v) => ({
        id: `${p.id}|${v.id}`,
        group: p.kategori,
        link: `/yonetim/urunler/${encodeURIComponent(p.id)}`,
        search: `${p.ad.tr} ${p.ad.en ?? ""} ${v.ad} ${v.olcu} ${v.urunKodu ?? ""} ${v.barkod ?? ""}`,
        flags: [v.fiyat == null ? "fiyatsiz" : "", !v.urunKodu ? "kodsuz" : "", !v.barkod ? "barkodsuz" : "", p.aktif ? "" : "pasif"].filter(Boolean),
        values: {
          urun: p.ad.tr,
          olcu: v.olcu,
          ozellik: v.ozellik ?? "",
          ad: v.ad,
          koliAdet: v.koliAdet,
          koliBirim: v.koliBirim,
          urunKodu: v.urunKodu ?? "",
          barkod: v.barkod ?? "",
          fiyat: v.fiyat,
        },
      })),
    );
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Seçenekler & Fiyatlar</h1>
      <p className="mb-2 text-sm text-steel">
        Her satır bir hacim/ölçü seçeneğidir. Fiyatlar yalnızca giriş yapmış bayilere, bayi grubunun iskontosu düşülerek gösterilir. Toplu zam için satırları seçin → “Liste fiyatı” → “Yüzde değiştir (%)”.
      </p>
      <DataGrid
        cols={cols}
        rows={rows}
        save={saveVariantCells}
        groups={catOpts}
        linkLabel="Ürün"
        flagFilters={[
          { id: "fiyatsiz", label: "Fiyatı girilmemiş" },
          { id: "kodsuz", label: "Ürün kodu yok" },
          { id: "barkodsuz", label: "Barkod yok" },
          { id: "pasif", label: "Sitede gizli ürünler" },
        ]}
      />
    </div>
  );
}
