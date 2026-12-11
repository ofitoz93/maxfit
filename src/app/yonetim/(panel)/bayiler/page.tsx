import { get, list } from "@/lib/db";
import { DealersAdmin } from "./DealersAdmin";

export const metadata = { title: "Bayiler & Gruplar" };

export default async function DealersPage({ searchParams }: { searchParams: Promise<{ talep?: string }> }) {
  const { talep } = await searchParams;
  const [dealers, groups, req] = await Promise.all([list("dealers"), list("dealerGroups"), talep ? get("requests", talep) : null]);
  const prefill = req ? { firma: req.firma, yetkili: req.ad, eposta: req.eposta, telefon: req.telefon, sehir: req.sehir } : null;
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Bayiler & Gruplar</h1>
      <p className="mb-6 text-sm text-steel">
        Bayiler, sitedeki “Bayi Girişi”nden e-posta ve şifreyle girer; fiyat listesini kendi grubunun iskontosuyla görür ve sipariş talebi gönderir. Şifreyi bayiye kendiniz iletin.
      </p>
      <DealersAdmin
        dealers={dealers.map((d) => ({ ...d, sifreHash: undefined })).sort((a, b) => a.firma.localeCompare(b.firma, "tr"))}
        groups={groups.sort((a, b) => a.ad.localeCompare(b.ad, "tr"))}
        prefill={prefill}
      />
    </div>
  );
}
