"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { FaqItem, L10n, Settings } from "@/lib/types";
import { saveSettings, uploadAsset } from "../../actions";

const input = "mt-1 h-10 w-full rounded-md border border-line px-3 text-sm font-normal outline-none focus:border-orange";
const box = "rounded-xl border border-line p-5";
const LANGS = ["tr", "en", "ar", "ru"] as const;

function Multi({ label, value, onChange, rows = 4 }: { label: string; value: L10n; onChange: (v: L10n) => void; rows?: number }) {
  const [l, setL] = useState<(typeof LANGS)[number]>("tr");
  return (
    <div>
      <div className="mb-1 flex items-center gap-1">
        <span className="me-3 text-sm font-semibold">{label}</span>
        {LANGS.map((x) => (
          <button key={x} type="button" onClick={() => setL(x)} className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${l === x ? "bg-ink text-white" : "bg-paper"}`}>
            {x}
            {!value[x] && x !== "tr" ? " ○" : ""}
          </button>
        ))}
      </div>
      {rows === 1 ? (
        <input value={value[l] ?? ""} dir={l === "ar" ? "rtl" : "ltr"} onChange={(e) => onChange({ ...value, [l]: e.target.value })} className={input} />
      ) : (
        <textarea value={value[l] ?? ""} dir={l === "ar" ? "rtl" : "ltr"} onChange={(e) => onChange({ ...value, [l]: e.target.value })} rows={rows} className="w-full rounded-md border border-line p-3 text-sm outline-none focus:border-orange" />
      )}
      {l !== "tr" && <p className="text-xs text-mist">Boş bırakılırsa İngilizce (o da yoksa Türkçe) metin gösterilir.</p>}
    </div>
  );
}

export function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const pdf = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));
  const text = (k: keyof Settings, label: string, hint?: string, type = "text") => (
    <label className="text-sm font-semibold">
      {label}
      <input type={type} value={String(s[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} className={input} />
      {hint && <span className="mt-0.5 block text-xs font-normal text-mist">{hint}</span>}
    </label>
  );
  const faq = (i: number, f: FaqItem) => setS((p) => ({ ...p, sss: p.sss.map((x, j) => (j === i ? f : x)) }));

  return (
    <form
      className="space-y-6 pb-20"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const r = await saveSettings(s);
        setBusy(false);
        setMsg(r.ok ? { t: "ok", s: "Kaydedildi. Site güncellendi." } : { t: "err", s: r.error });
        if (r.ok) router.refresh();
      }}
    >
      <section className={box}>
        <h2 className="mb-4 font-bold">İletişim</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {text("telefon", "Telefon", "Sitede görünen biçimde yazın: 0 (850) 307 04 47")}
          {text("whatsapp", "WhatsApp numarası", "Ülke koduyla: 905XXXXXXXXX. Boşsa WhatsApp butonu gizlenir.")}
          {text("eposta", "Genel e-posta (sitede görünür)", "Boşsa sitede gösterilmez.", "email")}
          {text("bildirimEposta", "Bildirim e-postası (formlar buraya gelir)", "Birden fazlaysa virgülle ayırın. Sitede görünmez.")}
          <label className="text-sm font-semibold md:col-span-2">
            Adres
            <textarea value={s.adres} onChange={(e) => set("adres", e.target.value)} rows={2} className="mt-1 w-full rounded-md border border-line p-3 text-sm font-normal" />
          </label>
          {text("haritaSorgu", "Harita arama metni", "Google Haritalar'da doğru noktayı bulan metin (ör. firma adı + adres). Boşsa adres kullanılır.")}
          {text("unvan", "Şirket ticari unvanı", "KVKK metninde veri sorumlusu olarak yazılır.")}
        </div>
      </section>

      <section className={box}>
        <h2 className="mb-4 font-bold">Sosyal medya</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(["instagram", "facebook", "linkedin", "youtube", "x"] as const).map((k) => (
            <label key={k} className="text-sm font-semibold capitalize">
              {k === "x" ? "X (Twitter)" : k}
              <input value={s.sosyal[k]} onChange={(e) => set("sosyal", { ...s.sosyal, [k]: e.target.value })} placeholder="https://…" className={input} />
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-mist">Boş bırakılan hesaplar sitede gösterilmez.</p>
      </section>

      <section className={box}>
        <h2 className="mb-4 font-bold">Katalog ve fiyat</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="text-sm font-semibold">
            Katalog PDF
            <p className="mt-1 font-normal">
              <a href={s.katalogPdf} target="_blank" className="text-orange-text underline">
                {s.katalogPdf.split("/").pop()}
              </a>
            </p>
            <input
              ref={pdf}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setMsg({ t: "ok", s: "Yükleniyor…" });
                const fd = new FormData();
                fd.append("file", f);
                fd.append("folder", "katalog");
                const r = await uploadAsset(fd);
                if (r.ok) {
                  set("katalogPdf", r.url);
                  setMsg({ t: "ok", s: "Yeni katalog yüklendi. Kaydetmeyi unutmayın." });
                } else setMsg({ t: "err", s: r.error });
              }}
            />
            <button type="button" onClick={() => pdf.current?.click()} className="mt-2 h-9 rounded-md border border-line px-3 font-semibold">
              Yeni katalog yükle
            </button>
          </div>
          <label className="text-sm font-semibold">
            Para birimi (bayi fiyatları)
            <select value={s.paraBirimi} onChange={(e) => set("paraBirimi", e.target.value)} className={input}>
              <option value="TRY">TRY – Türk lirası</option>
              <option value="USD">USD – ABD doları</option>
              <option value="EUR">EUR – Euro</option>
            </select>
          </label>
        </div>
      </section>

      <section className={`${box} space-y-5`}>
        <h2 className="font-bold">Kurumsal metinler</h2>
        <Multi label="Hakkımızda" value={s.hakkimizda} onChange={(v) => set("hakkimizda", v)} rows={8} />
        <Multi label="Fason üretim başlığı" value={s.fasonBaslik} onChange={(v) => set("fasonBaslik", v)} rows={1} />
        <Multi label="Fason üretim metni" value={s.fasonMetin} onChange={(v) => set("fasonMetin", v)} rows={4} />
      </section>

      <section className={box}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">Sıkça sorulan sorular ({s.sss.length})</h2>
          <button
            type="button"
            onClick={() => set("sss", [...s.sss, { id: `sss-${Date.now().toString(36)}`, soru: { tr: "" }, cevap: { tr: "" } }])}
            className="rounded-md bg-ink px-3 py-1.5 text-sm font-semibold text-white"
          >
            + Soru ekle
          </button>
        </div>
        <ol className="space-y-4">
          {s.sss.map((f, i) => (
            <li key={f.id} className="rounded-lg bg-paper p-4">
              <div className="mb-2 flex justify-between text-xs">
                <strong>Soru {i + 1}</strong>
                <span className="space-x-3">
                  <button type="button" disabled={i === 0} onClick={() => set("sss", s.sss.toSpliced(i - 1, 2, s.sss[i], s.sss[i - 1]))} className="underline disabled:opacity-30">
                    Yukarı
                  </button>
                  <button type="button" onClick={() => confirm("Bu soru silinsin mi?") && set("sss", s.sss.filter((_, j) => j !== i))} className="text-red-700 underline">
                    Sil
                  </button>
                </span>
              </div>
              <div className="space-y-3">
                <Multi label="Soru" value={f.soru} onChange={(v) => faq(i, { ...f, soru: v })} rows={1} />
                <Multi label="Cevap" value={f.cevap} onChange={(v) => faq(i, { ...f, cevap: v })} rows={3} />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:start-[220px]">
        <button disabled={busy} className="h-10 rounded-md bg-orange px-6 font-bold text-ink hover:bg-orange-hover disabled:opacity-50">
          {busy ? "Kaydediliyor…" : "Kaydet"}
        </button>
        {msg && <span className={`text-sm font-semibold ${msg.t === "ok" ? "text-green-800" : "text-red-700"}`}>{msg.s}</span>}
      </div>
    </form>
  );
}
