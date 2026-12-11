/**
 * KVKK aydınlatma metni ve çerez politikası ŞABLONLARI.
 * Yayına almadan önce hukuk danışmanınıza kontrol ettirin.
 * {unvan}, {adres}, {eposta}, {telefon} yer tutucuları panel > İçerik ayarlarından doldurulur.
 * AR/RU sürümlerinde İngilizce metin gösterilir.
 */
type Doc = { title: string; updated: string; sections: { h: string; p: string[] }[] };

export const privacy: { tr: Doc; en: Doc } = {
  tr: {
    title: "Kişisel Verilerin Korunması Aydınlatma Metni",
    updated: "Son güncelleme: 11.12.2026",
    sections: [
      {
        h: "1. Veri sorumlusu",
        p: [
          "6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu {unvan} (“MAX-FİT”), {adres} adresinde mukimdir. İletişim: {telefon} · {eposta}",
        ],
      },
      {
        h: "2. İşlenen kişisel veriler",
        p: [
          "Teklif, iletişim, bayilik başvurusu ve bayi paneli formları aracılığıyla: ad soyad, firma adı, e-posta adresi, telefon numarası, şehir/ülke, vergi dairesi/numarası (bayilik başvurusunda), talep ettiğiniz ürünler ve mesaj içeriği.",
          "Bayi paneli kullanımında: oturum bilgisi (zorunlu oturum çerezi) ve sipariş talepleri. Güvenlik amacıyla sunucu kayıtlarında IP adresi geçici olarak tutulabilir.",
        ],
      },
      {
        h: "3. İşleme amaçları ve hukuki sebepler",
        p: [
          "Verileriniz; fiyat teklifi hazırlanması ve iletilmesi, talep ve sorularınızın yanıtlanması, bayilik başvurusunun değerlendirilmesi, bayi ilişkisinin yürütülmesi ve sipariş taleplerinin işlenmesi amaçlarıyla işlenir.",
          "Hukuki sebepler: bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması (KVKK m.5/2-c), veri sorumlusunun meşru menfaati (m.5/2-f) ve hukuki yükümlülüklerin yerine getirilmesi (m.5/2-ç).",
        ],
      },
      {
        h: "4. Aktarım",
        p: [
          "Verileriniz, sitenin barındırılması, veritabanı ve e-posta bildirim hizmetleri için hizmet aldığımız altyapı sağlayıcılarına (yurt dışında sunucuları bulunabilen bulut hizmet sağlayıcıları dahil) yalnızca bu hizmetlerin sunulması için gerekli ölçüde aktarılabilir. Yurt dışına aktarım KVKK m.9 hükümlerine uygun olarak yapılır.",
          "Yasal zorunluluk halinde yetkili kamu kurum ve kuruluşlarıyla paylaşılabilir. Verileriniz pazarlama amacıyla üçüncü kişilere satılmaz veya kiralanmaz.",
        ],
      },
      {
        h: "5. Toplama yöntemi",
        p: ["Kişisel verileriniz, bu web sitesindeki formlar aracılığıyla elektronik ortamda, doğrudan sizden toplanır."],
      },
      {
        h: "6. Saklama süresi",
        p: ["Veriler, işleme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen zamanaşımı süreleri boyunca saklanır; süre sonunda silinir, yok edilir veya anonim hale getirilir."],
      },
      {
        h: "7. Haklarınız",
        p: [
          "KVKK m.11 uyarınca; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işleme amacını öğrenme, aktarıldığı kişileri bilme, eksik/yanlış işlenmişse düzeltilmesini, şartları oluştuğunda silinmesini isteme, otomatik sistemlerle analiz sonucu aleyhinize bir sonuca itiraz etme ve zarara uğramanız halinde zararın giderilmesini talep etme haklarına sahipsiniz.",
          "Başvurularınızı {eposta} adresine veya {adres} adresine yazılı olarak iletebilirsiniz.",
        ],
      },
    ],
  },
  en: {
    title: "Privacy Notice",
    updated: "Last updated: 11 December 2026",
    sections: [
      {
        h: "1. Data controller",
        p: ["Under Turkish Personal Data Protection Law No. 6698 (“KVKK”), the data controller is {unvan} (“MAX-FİT”), {adres}. Contact: {telefon} · {eposta}"],
      },
      {
        h: "2. Personal data we process",
        p: [
          "Through the quote, contact, dealer application and dealer portal forms: full name, company name, e-mail address, phone number, city/country, tax office/number (dealer application), the products you request and your message.",
          "When using the dealer portal: session information (strictly necessary session cookie) and order requests. Server logs may temporarily contain IP addresses for security purposes.",
        ],
      },
      {
        h: "3. Purposes and legal grounds",
        p: [
          "We process your data to prepare and send price quotes, answer your requests and questions, evaluate dealer applications, manage dealer relationships and process order requests.",
          "Legal grounds: necessity for entering into or performing a contract (KVKK Art. 5/2-c), our legitimate interests (Art. 5/2-f) and compliance with legal obligations (Art. 5/2-ç).",
        ],
      },
      {
        h: "4. Transfers",
        p: [
          "Your data may be transferred to the infrastructure providers we use for hosting, database and e-mail notification services (including cloud providers with servers abroad), only to the extent necessary to provide these services and in accordance with KVKK Art. 9.",
          "Data may be shared with competent authorities where required by law. We never sell or rent your data to third parties for marketing.",
        ],
      },
      { h: "5. Collection method", p: ["Your personal data is collected electronically, directly from you, through the forms on this website."] },
      {
        h: "6. Retention",
        p: ["Data is kept for as long as required by the purpose of processing and the applicable statutory limitation periods, and is then deleted, destroyed or anonymised."],
      },
      {
        h: "7. Your rights",
        p: [
          "Under KVKK Art. 11 you have the right to learn whether your data is processed, request information, learn the purpose of processing, know the recipients, request correction or deletion, object to adverse automated decisions and claim compensation for damages.",
          "You can send your requests to {eposta} or in writing to {adres}.",
        ],
      },
    ],
  },
};

export const cookies: { tr: Doc; en: Doc } = {
  tr: {
    title: "Çerez Politikası",
    updated: "Son güncelleme: 11.12.2026",
    sections: [
      {
        h: "Kullandığımız çerezler",
        p: [
          "Bu sitede reklam, analiz veya izleme amaçlı çerez kullanılmaz. Yalnızca sitenin çalışması için zorunlu olan aşağıdaki çerez ve depolama alanları kullanılır:",
          "• mf_dealer / mf_admin: Bayi paneli veya yönetim paneline giriş yaptığınızda oturumunuzu korur (7 gün, yalnızca giriş yapıldığında).",
          "• mf_locale: Seçtiğiniz dili hatırlar (1 yıl).",
          "• Tarayıcı depolaması (localStorage): Teklif listenizdeki ürünleri ve çerez bildiriminin kapatıldığını hatırlar. Bu bilgiler cihazınızda kalır, sunucumuza yalnızca formu gönderdiğinizde iletilir.",
        ],
      },
      {
        h: "Üçüncü taraf içerik",
        p: ["İletişim sayfasındaki harita, yalnızca “Haritayı göster” butonuna tıkladığınızda Google Haritalar’dan yüklenir. Bu durumda Google kendi çerezlerini kullanabilir."],
      },
      {
        h: "Çerezleri yönetme",
        p: ["Tarayıcı ayarlarınızdan çerezleri silebilir veya engelleyebilirsiniz. Zorunlu çerezlerin engellenmesi halinde bayi paneline giriş yapılamaz."],
      },
    ],
  },
  en: {
    title: "Cookie Policy",
    updated: "Last updated: 11 December 2026",
    sections: [
      {
        h: "Cookies we use",
        p: [
          "This site does not use advertising, analytics or tracking cookies. Only the following strictly necessary cookies and storage are used:",
          "• mf_dealer / mf_admin: keeps you logged in to the dealer portal or admin panel (7 days, only after login).",
          "• mf_locale: remembers your language (1 year).",
          "• Browser storage (localStorage): remembers your quote list and that you dismissed the cookie notice. This data stays on your device and is only sent to us when you submit the form.",
        ],
      },
      {
        h: "Third-party content",
        p: ["The map on the contact page is loaded from Google Maps only when you click “Show map”. Google may then use its own cookies."],
      },
      { h: "Managing cookies", p: ["You can delete or block cookies in your browser settings. If you block necessary cookies, you will not be able to log in to the dealer portal."] },
    ],
  },
};
