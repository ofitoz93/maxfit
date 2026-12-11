export const LOCALES = ["tr", "en", "ar", "ru"] as const;
export type Locale = (typeof LOCALES)[number];

/** Çok dilli metin. TR her zaman zorunlu; boş dillerde EN, o da yoksa TR gösterilir. */
export type L10n = { tr: string; en?: string; ar?: string; ru?: string };

export type TranslationStatus = "yok" | "taslak" | "onayli";

export type Variant = {
  id: string;
  ad: string; // katalog tablosundaki ürün adı (TR, büyük harf)
  olcu: string; // "500 ML", "30 LT", "50X70 CM"
  ozellik: string | null; // "160 GSM" gibi ek bilgi
  koliAdet: number | null;
  koliBirim: "adet" | "paket" | "set";
  urunKodu: string | null;
  barkod: string | null;
  fiyat: number | null; // liste fiyatı (KDV hariç). Yalnızca bayilere gösterilir.
};

export type ColorOption = { grup: string; kod: string | null; ad: string; renk: string | null };

export type Product = {
  id: string;
  slug: string;
  kategori: string;
  sira: number;
  aktif: boolean;
  ad: L10n;
  aciklama: L10n;
  digerAdlar: string[];
  ceviri: { ar: TranslationStatus; ru: TranslationStatus };
  varyantlar: Variant[];
  renkler: ColorOption[];
  gorsel: { ana: string | null; galeri: { src: string; alt?: string }[]; kaynak: "katalog-stok" | "gercek" };
  belgeler: { sds: string | null; tds: string | null };
  katalogSayfasi: number | null;
  kontrolGerekli: boolean;
  notlar: string[];
  guncelleme: string;
};

export type Category = {
  slug: string;
  ad: L10n;
  aciklama: L10n;
  sira: number;
};

export type FaqItem = { id: string; soru: L10n; cevap: L10n };

export type Settings = {
  telefon: string;
  adres: string;
  eposta: string;
  bildirimEposta: string;
  whatsapp: string;
  sosyal: { instagram: string; facebook: string; linkedin: string; youtube: string; x: string };
  unvan: string;
  haritaSorgu: string;
  paraBirimi: string;
  hakkimizda: L10n;
  fasonBaslik: L10n;
  fasonMetin: L10n;
  sss: FaqItem[];
  katalogPdf: string;
};

export type DealerGroup = { id: string; ad: string; iskonto: number };

export type Dealer = {
  id: string;
  firma: string;
  yetkili: string;
  eposta: string;
  telefon: string;
  sehir: string;
  grupId: string;
  durum: "aktif" | "pasif";
  sifreHash: string;
  olusturma: string;
};

export type RequestType = "teklif" | "iletisim" | "bayilik" | "bayi-siparis";
export type RequestStatus = "yeni" | "gorusuldu" | "kapandi";

export type RequestItem = {
  urunId: string;
  urunAd: string;
  varyantId: string;
  varyantAd: string;
  olcu: string;
  adet: number;
};

export type InboundRequest = {
  id: string;
  tur: RequestType;
  durum: RequestStatus;
  olusturma: string;
  dil: Locale;
  ad: string;
  firma: string;
  eposta: string;
  telefon: string;
  sehir: string;
  mesaj: string;
  kalemler: RequestItem[];
  dealerId: string | null;
  adminNot: string;
};

export type Collections = {
  products: Product;
  categories: Category;
  settings: Settings;
  dealerGroups: DealerGroup;
  dealers: Dealer;
  requests: InboundRequest;
};
export type CollectionName = keyof Collections;
