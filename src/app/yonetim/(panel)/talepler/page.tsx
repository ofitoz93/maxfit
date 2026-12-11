import { list } from "@/lib/db";
import { RequestList } from "./RequestList";

export const metadata = { title: "Talepler" };

export default async function RequestsAdmin() {
  const [requests, dealers] = await Promise.all([list("requests"), list("dealers")]);
  const known = new Set(dealers.map((d) => d.eposta.toLowerCase()));
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Talepler</h1>
      <p className="mb-4 text-sm text-steel">Sitedeki teklif, iletişim, bayilik ve bayi sipariş formlarından gelen tüm kayıtlar. Her talep ayrıca bildirim e-postasına gönderilir.</p>
      <RequestList requests={[...requests].sort((a, b) => b.olusturma.localeCompare(a.olusturma))} knownDealerEmails={[...known]} />
    </div>
  );
}
