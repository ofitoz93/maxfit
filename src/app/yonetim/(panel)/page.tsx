import Link from "next/link";
import { isSupabase, list } from "@/lib/db";
import { loadCatalog, refreshSite } from "../actions";

export const metadata = { title: "Özet" };

const TUR = { teklif: "Teklif", iletisim: "İletişim", bayilik: "Bayilik başvurusu", "bayi-siparis": "Bayi siparişi" } as const;

export default async function Dashboard() {
  const [products, requests, dealers] = await Promise.all([list("products"), list("requests"), list("dealers")]);
  const variants = products.flatMap((p) => p.varyantlar);
  const cards = [
    { label: "Ürün (aktif / toplam)", value: `${products.filter((p) => p.aktif).length} / ${products.length}`, href: "/yonetim/urunler" },
    { label: "Seçenek (fiyatı girilmiş)", value: `${variants.filter((v) => v.fiyat != null).length} / ${variants.length}`, href: "/yonetim/fiyatlar" },
    { label: "Kontrol gerekli ürün", value: products.filter((p) => p.kontrolGerekli).length, href: "/yonetim/urunler?f=kontrol" },
    { label: "Çeviri onayı bekleyen", value: products.filter((p) => p.ceviri.ar === "taslak" || p.ceviri.ru === "taslak").length, href: "/yonetim/urunler?f=ceviri" },
    { label: "Yeni talep", value: requests.filter((r) => r.durum === "yeni").length, href: "/yonetim/talepler" },
    { label: "Aktif bayi", value: dealers.filter((d) => d.durum === "aktif").length, href: "/yonetim/bayiler" },
  ];
  const recent = [...requests].sort((a, b) => b.olusturma.localeCompare(a.olusturma)).slice(0, 8);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Özet</h1>
        <form action={refreshSite}>
          <button className="rounded-md border border-line px-3 py-2 text-sm font-semibold hover:border-ink" title="Veritabanı panel dışından (ör. npm run seed) değiştirildiyse kullanın">
            Site önbelleğini yenile
          </button>
        </form>
      </div>
      {!isSupabase() && process.env.VERCEL && (
        <p role="alert" className="mb-6 rounded-xl border border-orange bg-orange/10 p-4 text-sm font-semibold">
          Veritabanı bağlı değil: ürünler koda gömülü katalogdan gösteriliyor. Değişiklikler ve form talepleri kaydedilemez. Vercel ortam değişkenlerine
          NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY ekleyip yeniden yayınlayın.
        </p>
      )}
      {isSupabase() && products.length === 0 && (
        <form action={loadCatalog} className="mb-6 rounded-xl border border-orange bg-orange/10 p-4">
          <p className="mb-3 text-sm font-semibold">Veritabanı boş. Katalogdaki 75 ürünü, kategorileri ve ayarları tek seferde yükleyin.</p>
          <button className="rounded-md bg-orange px-4 py-2 text-sm font-bold text-ink hover:bg-orange-hover">Katalog ürünlerini yükle</button>
        </form>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="block rounded-xl border border-line p-5 hover:border-orange">
              <p className="text-sm text-steel">{c.label}</p>
              <p className="mt-1 text-3xl font-bold">{c.value}</p>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 mb-3 text-lg font-bold">Son talepler</h2>
      {recent.length === 0 ? (
        <p className="text-steel">Henüz talep yok.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {recent.map((r) => (
            <li key={r.id}>
              <Link href={`/yonetim/talepler#${r.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3 hover:bg-paper">
                <span className="w-36 text-sm text-steel">{new Date(r.olusturma).toLocaleString("tr-TR")}</span>
                <span className="rounded bg-paper px-2 py-0.5 text-xs font-semibold">{TUR[r.tur]}</span>
                <span className="font-semibold">{r.firma || r.ad}</span>
                {r.kalemler.length > 0 && <span className="text-sm text-steel">{r.kalemler.length} kalem</span>}
                {r.durum === "yeni" && <span className="ms-auto rounded-full bg-orange px-2 text-xs font-bold">Yeni</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
