import type { Settings } from "./types";

/** Veritabanında ayar yoksa kullanılan varsayılanlar (katalogdan gelen bilgiler). */
export const DEFAULT_SETTINGS: Settings = {
  telefon: "0 (850) 307 04 47",
  adres: "İstasyon Mah. Yarış Çıkmazı Sk. No:1 İSTİM B Blok Zemin Kat No: 40 Tuzla / İSTANBUL",
  eposta: "",
  bildirimEposta: "",
  whatsapp: "",
  sosyal: { instagram: "", facebook: "", linkedin: "", youtube: "", x: "" },
  unvan: "",
  haritaSorgu: "İstasyon Mah. Yarış Çıkmazı Sk. No:1 İSTİM B Blok Tuzla İstanbul",
  paraBirimi: "TRY",
  hakkimizda: { tr: "" },
  fasonBaslik: { tr: "Fason Üretim" },
  fasonMetin: { tr: "" },
  sss: [],
  katalogPdf: "/katalog/max-fit-urun-katalogu.pdf",
};

// Öncelik: elle girilen adres → Vercel'in üretim alan adı → yerel
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000")).replace(/\/$/, "");
