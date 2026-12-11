import Link from "next/link";
import { notFound } from "next/navigation";
import { get, list } from "@/lib/db";
import type { Product } from "@/lib/types";
import { ProductForm } from "./ProductForm";

export const metadata = { title: "Ürün düzenle" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = decodeURIComponent(raw);
  const cats = (await list("categories")).sort((a, b) => a.sira - b.sira);
  const isNew = id === "yeni";
  let product: Product | null;
  if (isNew) {
    product = {
      id: "",
      slug: "",
      kategori: cats[0]?.slug ?? "",
      sira: 999,
      aktif: false,
      ad: { tr: "", en: "" },
      aciklama: { tr: "", en: "" },
      digerAdlar: [],
      ceviri: { ar: "yok", ru: "yok" },
      varyantlar: [{ id: "new-1", ad: "", olcu: "", ozellik: null, koliAdet: null, koliBirim: "adet", urunKodu: null, barkod: null, fiyat: null }],
      renkler: [],
      gorsel: { ana: null, galeri: [], kaynak: "gercek" },
      belgeler: { sds: null, tds: null },
      katalogSayfasi: null,
      kontrolGerekli: false,
      notlar: [],
      guncelleme: "",
    };
  } else {
    product = await get("products", id);
  }
  if (!product) notFound();
  return (
    <div>
      <p className="mb-1 text-sm">
        <Link href="/yonetim/urunler" className="text-steel hover:underline">
          ← Ürünler
        </Link>
      </p>
      <h1 className="mb-1 text-2xl font-bold">{isNew ? "Yeni ürün" : product.ad.tr}</h1>
      {!isNew && <p className="mb-5 text-xs text-mist">Son güncelleme: {product.guncelleme ? new Date(product.guncelleme).toLocaleString("tr-TR") : "—"}</p>}
      {isNew && <p className="mb-5 text-sm text-steel">Yeni ürün “Sitede göster” işaretlenene kadar gizli kalır.</p>}
      <ProductForm initial={product} isNew={isNew} categories={cats.map((c) => ({ value: c.slug, label: c.ad.tr }))} />
    </div>
  );
}
