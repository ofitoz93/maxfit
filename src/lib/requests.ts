import "server-only";
import { randomUUID } from "crypto";
import * as db from "./db";
import { getProducts, getSettings } from "./data";
import { sendMail } from "./mail";
import type { InboundRequest, RequestItem } from "./types";

/** Form talepleri: kaydetme, ürün kalemlerini sunucuda doğrulama ve e-posta bildirimi. */
export async function save(r: Omit<InboundRequest, "id" | "durum" | "olusturma" | "adminNot" | "dealerId"> & { dealerId?: string | null }) {
  const req: InboundRequest = {
    ...r,
    dealerId: r.dealerId ?? null,
    id: `${new Date().toISOString().slice(0, 10)}-${randomUUID().slice(0, 8)}`,
    durum: "yeni",
    olusturma: new Date().toISOString(),
    adminNot: "",
  };
  await db.put("requests", req.id, req);
  return req;
}

const TITLES = { teklif: "Yeni teklif talebi", iletisim: "Yeni iletişim mesajı", bayilik: "Yeni bayilik başvurusu", "bayi-siparis": "Yeni bayi sipariş talebi" };

export async function notify(req: InboundRequest) {
  const s = await getSettings();
  const lines = [
    `${TITLES[req.tur]} (${req.id})`,
    "",
    `Ad Soyad: ${req.ad}`,
    `Firma: ${req.firma || "-"}`,
    `E-posta: ${req.eposta}`,
    `Telefon: ${req.telefon}`,
    `Şehir/Ülke: ${req.sehir || "-"}`,
    `Dil: ${req.dil.toUpperCase()}`,
    "",
    ...(req.kalemler.length ? ["Ürünler:", ...req.kalemler.map((k) => `- ${k.urunAd} | ${k.olcu} | ${k.varyantAd} | ${k.adet} koli`), ""] : []),
    req.mesaj ? `Mesaj:\n${req.mesaj}` : "",
    "",
    "Yönetim panelinden görüntüleyin: /yonetim/talepler",
  ];
  await sendMail({
    to: s.bildirimEposta || process.env.NOTIFY_EMAIL || "",
    subject: `[MAX-FİT] ${TITLES[req.tur]} – ${req.firma || req.ad}`,
    text: lines.join("\n"),
    replyTo: req.eposta,
  });
}

export async function resolveItems(items: { variantId: string; adet: number }[]): Promise<RequestItem[]> {
  const products = await getProducts();
  const out: RequestItem[] = [];
  for (const it of items) {
    for (const p of products) {
      const v = p.varyantlar.find((x) => x.id === it.variantId);
      if (v) {
        out.push({ urunId: p.id, urunAd: p.ad.tr, varyantId: v.id, varyantAd: v.ad, olcu: v.olcu, adet: it.adet });
        break;
      }
    }
  }
  return out;
}

