import { list } from "@/lib/db";
import { DataGrid, type GridCol, type GridRow } from "../../_ui/DataGrid";
import { saveCategoryCells } from "../../actions";
import { AddCategory } from "./AddCategory";

export const metadata = { title: "Kategoriler" };

export default async function CategoriesAdmin() {
  const [cats, products] = await Promise.all([list("categories"), list("products")]);
  const cols: GridCol[] = [
    { key: "slug", label: "Adres", type: "readonly", width: 120 },
    { key: "sira", label: "Sıra", type: "number", width: 64 },
    ...(["tr", "en", "ar", "ru"] as const).map((l) => ({ key: `ad.${l}`, label: `Ad (${l.toUpperCase()})`, type: "text" as const, width: 170 })),
    ...(["tr", "en"] as const).map((l) => ({ key: `aciklama.${l}`, label: `Açıklama (${l.toUpperCase()})`, type: "longtext" as const, width: 300 })),
    { key: "n", label: "Ürün", type: "readonly", width: 60 },
  ];
  const rows: GridRow[] = cats
    .sort((a, b) => a.sira - b.sira)
    .map((c) => ({
      id: c.slug,
      search: `${c.ad.tr} ${c.ad.en ?? ""} ${c.slug}`,
      values: {
        slug: c.slug,
        sira: c.sira,
        "ad.tr": c.ad.tr,
        "ad.en": c.ad.en ?? "",
        "ad.ar": c.ad.ar ?? "",
        "ad.ru": c.ad.ru ?? "",
        "aciklama.tr": c.aciklama?.tr ?? "",
        "aciklama.en": c.aciklama?.en ?? "",
        n: products.filter((p) => p.kategori === c.slug).length,
      },
    }));
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Kategoriler</h1>
      <p className="mb-2 text-sm text-steel">Kategori adları menüde, filtrelerde ve sayfa başlıklarında kullanılır. Açıklama, kategori sayfasının üst metni ve arama motoru açıklamasıdır.</p>
      <DataGrid cols={cols} rows={rows} save={saveCategoryCells} toolbar={<AddCategory />} />
    </div>
  );
}
