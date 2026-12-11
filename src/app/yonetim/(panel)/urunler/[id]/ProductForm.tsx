"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColorOption, Product, TranslationStatus, Variant } from "@/lib/types";
import { deleteProduct, saveProduct, uploadAsset } from "../../../actions";

const LANGS = [
  { id: "tr", label: "Türkçe" },
  { id: "en", label: "English" },
  { id: "ar", label: "العربية", dir: "rtl" },
  { id: "ru", label: "Русский" },
] as const;
type Lang = (typeof LANGS)[number]["id"];

const input = "h-10 w-full rounded-md border border-line px-3 text-sm outline-none focus:border-orange";
const box = "rounded-xl border border-line p-5";

export function ProductForm({ initial, categories, isNew }: { initial: Product; categories: { value: string; label: string }[]; isNew: boolean }) {
  const router = useRouter();
  const [p, setP] = useState<Product>(initial);
  const [lang, setLang] = useState<Lang>("tr");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  function up(fn: (d: Product) => void) {
    setP((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });
    setDirty(true);
  }
  const setVar = (i: number, k: keyof Variant, v: unknown) => up((d) => ((d.varyantlar[i] as Record<string, unknown>)[k] = v));
  const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")));

  async function onSave() {
    setBusy(true);
    setMsg(null);
    const r = await saveProduct(p, isNew);
    setBusy(false);
    if (r.ok) {
      setDirty(false);
      setMsg({ t: "ok", s: "Kaydedildi. Site güncellendi." });
      if (isNew || r.id !== initial.id) router.replace(`/yonetim/urunler/${encodeURIComponent(r.id)}`);
      else router.refresh();
    } else setMsg({ t: "err", s: r.error });
  }

  const status = (l: "ar" | "ru") => p.ceviri[l];

  return (
    <div className="space-y-6 pb-24">
      {/* Genel */}
      <section className={box}>
        <h2 className="mb-4 font-bold">Genel</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-sm font-semibold">
            Kategori
            <select value={p.kategori} onChange={(e) => up((d) => (d.kategori = e.target.value))} className={`${input} mt-1`}>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Sıra (kategori içinde)
            <input type="number" value={p.sira} onChange={(e) => up((d) => (d.sira = Number(e.target.value) || 0))} className={`${input} mt-1`} />
          </label>
          <label className="text-sm font-semibold">
            Adres (slug)
            <input value={p.slug} onChange={(e) => up((d) => (d.slug = e.target.value))} placeholder="Boşsa adından üretilir" className={`${input} mt-1 font-mono`} />
          </label>
          <label className="text-sm font-semibold">
            Katalog sayfası
            <input value={p.katalogSayfasi ?? ""} onChange={(e) => up((d) => (d.katalogSayfasi = num(e.target.value)))} className={`${input} mt-1`} inputMode="numeric" />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={p.aktif} onChange={(e) => up((d) => (d.aktif = e.target.checked))} className="h-4 w-4 accent-[#f27916]" /> Sitede göster
          </label>
          <label className="flex items-center gap-2 font-semibold">
            <input type="checkbox" checked={p.kontrolGerekli} onChange={(e) => up((d) => (d.kontrolGerekli = e.target.checked))} className="h-4 w-4 accent-[#f27916]" /> Kontrol gerekli
          </label>
        </div>
        {!isNew && p.slug !== initial.slug && <p className="mt-3 text-sm text-orange-text">Adres değişirse eski bağlantılar çalışmaz; arama motorlarında yeniden indekslenmesi zaman alır.</p>}
      </section>

      {/* Metinler */}
      <section className={box}>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h2 className="me-4 font-bold">Ad ve açıklama</h2>
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLang(l.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold ${lang === l.id ? "bg-ink text-white" : "bg-paper hover:bg-line"}`}
            >
              {l.label}
              {(l.id === "ar" || l.id === "ru") && status(l.id) === "taslak" && <span className="ms-1 text-orange">●</span>}
            </button>
          ))}
        </div>
        {(() => {
          const L = LANGS.find((x) => x.id === lang)!;
          const dir = "dir" in L ? L.dir : "ltr";
          return (
            <div className="space-y-3" dir={dir}>
              <label className="block text-sm font-semibold">
                Ürün adı ({L.label}) {lang === "tr" && "*"}
                <input value={p.ad[lang] ?? ""} onChange={(e) => up((d) => (d.ad[lang] = e.target.value))} className={`${input} mt-1`} />
              </label>
              <label className="block text-sm font-semibold">
                Açıklama ({L.label})
                <textarea value={p.aciklama[lang] ?? ""} onChange={(e) => up((d) => (d.aciklama[lang] = e.target.value))} rows={6} className="mt-1 w-full rounded-md border border-line p-3 text-sm outline-none focus:border-orange" />
              </label>
              {lang === "en" && <p className="text-xs text-mist">Katalogdaki İngilizce ad: {initial.ad.en}</p>}
              {(lang === "ar" || lang === "ru") && (
                <div className="flex flex-wrap items-center gap-3 rounded-md bg-paper p-3 text-sm" dir="ltr">
                  <span>Çeviri durumu:</span>
                  <select
                    value={status(lang)}
                    onChange={(e) => up((d) => (d.ceviri[lang as "ar" | "ru"] = e.target.value as TranslationStatus))}
                    className="h-9 rounded-md border border-line bg-white px-2"
                  >
                    <option value="yok">Yok (İngilizce gösterilir)</option>
                    <option value="taslak">Taslak – sitede “taslak çeviri” notuyla gösterilir</option>
                    <option value="onayli">Onaylı</option>
                  </select>
                  {status(lang) === "taslak" && (
                    <button type="button" onClick={() => up((d) => (d.ceviri[lang as "ar" | "ru"] = "onayli"))} className="h-9 rounded-md bg-ink px-3 font-semibold text-white">
                      Çeviriyi onayla
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })()}
        <label className="mt-4 block text-sm font-semibold">
          Diğer adlar (her satıra bir ad; aramada ve ürün sayfasında “diğer adı” olarak görünür)
          <textarea
            value={p.digerAdlar.join("\n")}
            onChange={(e) => up((d) => (d.digerAdlar = e.target.value.split("\n").map((s) => s.trimStart())))}
            onBlur={() => up((d) => (d.digerAdlar = d.digerAdlar.map((s) => s.trim()).filter(Boolean)))}
            rows={2}
            className="mt-1 w-full rounded-md border border-line p-3 text-sm font-normal"
          />
        </label>
      </section>

      {/* Seçenekler */}
      <section className={box}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Hacim / ölçü seçenekleri</h2>
          <button
            type="button"
            onClick={() =>
              up((d) =>
                d.varyantlar.push({ id: `new-${Date.now()}`, ad: d.ad.tr.toLocaleUpperCase("tr-TR"), olcu: "", ozellik: null, koliAdet: null, koliBirim: "adet", urunKodu: null, barkod: null, fiyat: null }),
              )
            }
            className="rounded-md bg-ink px-3 py-1.5 text-sm font-semibold text-white"
          >
            + Seçenek ekle
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="text-start text-xs text-steel">
              <tr>
                {["Hacim/Ölçü", "Ek özellik", "Tablodaki ad", "Koli içi", "Birim", "Ürün kodu", "Barkod", "Liste fiyatı", ""].map((h) => (
                  <th key={h} className="px-1 pb-2 text-start font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.varyantlar.map((v, i) => (
                <tr key={v.id}>
                  <td className="p-1">
                    <input value={v.olcu} onChange={(e) => setVar(i, "olcu", e.target.value)} className={input} placeholder="500 ML" />
                  </td>
                  <td className="p-1">
                    <input value={v.ozellik ?? ""} onChange={(e) => setVar(i, "ozellik", e.target.value || null)} className={input} />
                  </td>
                  <td className="p-1">
                    <input value={v.ad} onChange={(e) => setVar(i, "ad", e.target.value)} className={input} />
                  </td>
                  <td className="w-24 p-1">
                    <input value={v.koliAdet ?? ""} onChange={(e) => setVar(i, "koliAdet", num(e.target.value))} className={input} inputMode="numeric" />
                  </td>
                  <td className="w-24 p-1">
                    <select value={v.koliBirim} onChange={(e) => setVar(i, "koliBirim", e.target.value)} className={input}>
                      <option>adet</option>
                      <option>paket</option>
                      <option>set</option>
                    </select>
                  </td>
                  <td className="p-1">
                    <input value={v.urunKodu ?? ""} onChange={(e) => setVar(i, "urunKodu", e.target.value || null)} className={input} />
                  </td>
                  <td className="p-1">
                    <input value={v.barkod ?? ""} onChange={(e) => setVar(i, "barkod", e.target.value || null)} className={input} />
                  </td>
                  <td className="w-28 p-1">
                    <input value={v.fiyat ?? ""} onChange={(e) => setVar(i, "fiyat", num(e.target.value))} className={`${input} text-end`} inputMode="decimal" />
                  </td>
                  <td className="p-1 whitespace-nowrap">
                    <button type="button" disabled={i === 0} onClick={() => up((d) => d.varyantlar.splice(i - 1, 0, d.varyantlar.splice(i, 1)[0]))} className="px-1.5 text-steel disabled:opacity-30" aria-label="Yukarı taşı">
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={p.varyantlar.length === 1}
                      onClick={() => confirm("Bu seçenek silinsin mi?") && up((d) => d.varyantlar.splice(i, 1))}
                      className="px-1.5 text-red-700 disabled:opacity-30"
                      aria-label="Seçeneği sil"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Görseller */}
      <section className={box}>
        <h2 className="mb-1 font-bold">Görseller</h2>
        <p className="mb-4 text-sm text-steel">Gerçek ürün fotoğrafı geldiğinde “Ana görseli değiştir” ile yükleyin (WebP veya PNG, saydam/açık zemin, en az 1200 px önerilir). Görsel kaynağı otomatik “gerçek” olarak işaretlenir.</p>
        <div className="flex flex-wrap gap-6">
          <div>
            <p className="mb-2 text-sm font-semibold">Ana görsel</p>
            <Thumb src={p.gorsel.ana} big />
            <Uploader
              label="Ana görseli değiştir"
              folder="urunler"
              accept="image/webp,image/png,image/jpeg,image/avif"
              onDone={(url) =>
                up((d) => {
                  d.gorsel.ana = url;
                  d.gorsel.kaynak = "gercek";
                })
              }
            />
          </div>
          <div className="min-w-[260px] flex-1">
            <p className="mb-2 text-sm font-semibold">Galeri</p>
            <ul className="flex flex-wrap gap-3">
              {p.gorsel.galeri.map((g, i) => (
                <li key={g.src + i} className="w-28">
                  <Thumb src={g.src} />
                  <input value={g.alt ?? ""} onChange={(e) => up((d) => (d.gorsel.galeri[i].alt = e.target.value))} placeholder="Açıklama" className="mt-1 h-8 w-full rounded border border-line px-2 text-xs" />
                  <div className="mt-1 flex justify-between text-xs">
                    <button type="button" onClick={() => up((d) => ([d.gorsel.ana, d.gorsel.galeri[i].src] = [g.src, d.gorsel.ana ?? g.src]))} className="underline">
                      Ana yap
                    </button>
                    <button type="button" onClick={() => up((d) => d.gorsel.galeri.splice(i, 1))} className="text-red-700 underline">
                      Kaldır
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <Uploader label="Galeriye ekle" folder="urunler" accept="image/webp,image/png,image/jpeg,image/avif" onDone={(url) => up((d) => d.gorsel.galeri.push({ src: url, alt: "" }))} />
            <label className="mt-4 flex items-center gap-2 text-sm">
              Görsel kaynağı:
              <select value={p.gorsel.kaynak} onChange={(e) => up((d) => (d.gorsel.kaynak = e.target.value as "gercek"))} className="h-9 rounded-md border border-line px-2">
                <option value="katalog-stok">Katalogdan (stok fotoğraf / çizim ambalaj)</option>
                <option value="gercek">Gerçek ürün fotoğrafı</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Belgeler */}
      <section className={box}>
        <h2 className="mb-4 font-bold">Belgeler (PDF)</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {(
            [
              ["sds", "Güvenlik Bilgi Formu (SDS)"],
              ["tds", "Teknik Bilgi Formu (TDS)"],
            ] as const
          ).map(([k, label]) => (
            <div key={k}>
              <p className="text-sm font-semibold">{label}</p>
              {p.belgeler[k] ? (
                <p className="mt-1 text-sm">
                  <a href={p.belgeler[k]!} target="_blank" className="text-orange-text underline">
                    Dosyayı aç
                  </a>{" "}
                  ·{" "}
                  <button type="button" onClick={() => up((d) => (d.belgeler[k] = null))} className="text-red-700 underline">
                    Kaldır
                  </button>
                </p>
              ) : (
                <p className="mt-1 text-sm text-mist">Eklenmemiş</p>
              )}
              <Uploader label="PDF yükle" folder="belgeler" accept="application/pdf" onDone={(url) => up((d) => (d.belgeler[k] = url))} />
            </div>
          ))}
        </div>
      </section>

      {/* Renkler */}
      <ColorsEditor colors={p.renkler} onChange={(c) => up((d) => (d.renkler = c))} />

      {/* Notlar */}
      <section className={box}>
        <h2 className="mb-1 font-bold">Kontrol notları</h2>
        <p className="mb-3 text-sm text-steel">Katalog analizinde bulunan tutarsızlıklar. Yalnızca panelde görünür. Çözdüğünüz notu kaldırın; not kalmayınca “Kontrol gerekli” işaretini kaldırabilirsiniz.</p>
        {p.notlar.length === 0 && <p className="text-sm text-mist">Not yok.</p>}
        <ul className="space-y-2">
          {p.notlar.map((n, i) => (
            <li key={i} className="flex gap-3 rounded-md bg-orange/10 p-3 text-sm">
              <span className="flex-1">{n}</span>
              <button type="button" onClick={() => up((d) => d.notlar.splice(i, 1))} className="shrink-0 text-xs font-semibold underline">
                Çözüldü, kaldır
              </button>
            </li>
          ))}
        </ul>
        <AddNote onAdd={(t) => up((d) => d.notlar.push(t))} />
      </section>

      {/* Kaydet çubuğu */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:start-[220px]">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={onSave} disabled={busy} className="h-10 rounded-md bg-orange px-6 font-bold text-ink hover:bg-orange-hover disabled:opacity-50">
            {busy ? "Kaydediliyor…" : isNew ? "Ürünü oluştur" : "Kaydet"}
          </button>
          {dirty && <span className="text-sm text-orange-text">Kaydedilmemiş değişiklik var</span>}
          {msg && <span className={`text-sm font-semibold ${msg.t === "ok" ? "text-green-800" : "text-red-700"}`}>{msg.s}</span>}
          {!isNew && (
            <>
              <a href={`/tr/urun/${initial.slug}`} target="_blank" className="ms-auto text-sm underline">
                Sitede gör ↗
              </a>
              <button
                type="button"
                onClick={async () => {
                  if (confirm(`“${initial.ad.tr}” kalıcı olarak silinsin mi? Bu işlem geri alınamaz. (Yalnızca gizlemek için “Sitede göster” işaretini kaldırın.)`)) await deleteProduct(initial.id);
                }}
                className="text-sm text-red-700 underline"
              >
                Ürünü sil
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Thumb({ src, big }: { src: string | null; big?: boolean }) {
  const size = big ? "h-48 w-40" : "h-28 w-28";
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={`${size} rounded-lg bg-paper object-contain p-2`} />
  ) : (
    <div className={`${size} grid place-items-center rounded-lg bg-paper text-xs text-mist`}>Görsel yok</div>
  );
}

function Uploader({ label, folder, accept, onDone }: { label: string; folder: string; accept: string; onDone: (url: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState("");
  return (
    <div className="mt-2">
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setState("Yükleniyor…");
          const fd = new FormData();
          fd.append("file", f);
          fd.append("folder", folder);
          const r = await uploadAsset(fd);
          if (r.ok) {
            onDone(r.url);
            setState("Yüklendi – kaydetmeyi unutmayın.");
          } else setState(r.error);
          if (ref.current) ref.current.value = "";
        }}
      />
      <button type="button" onClick={() => ref.current?.click()} className="h-9 rounded-md border border-line px-3 text-sm font-semibold hover:border-ink">
        {label}
      </button>
      {state && <span className="ms-2 text-xs text-steel">{state}</span>}
    </div>
  );
}

function AddNote({ onAdd }: { onAdd: (t: string) => void }) {
  const [t, setT] = useState("");
  return (
    <div className="mt-3 flex gap-2">
      <input value={t} onChange={(e) => setT(e.target.value)} placeholder="Yeni not…" className={input} />
      <button
        type="button"
        onClick={() => {
          if (t.trim()) onAdd(t.trim());
          setT("");
        }}
        className="h-10 shrink-0 rounded-md bg-ink px-3 text-sm font-semibold text-white"
      >
        Ekle
      </button>
    </div>
  );
}

function ColorsEditor({ colors, onChange }: { colors: ColorOption[]; onChange: (c: ColorOption[]) => void }) {
  const set = (i: number, k: keyof ColorOption, v: string) => onChange(colors.map((c, j) => (j === i ? { ...c, [k]: v || null } : c)));
  return (
    <section className={box}>
      <details>
        <summary className="cursor-pointer font-bold">Renk seçenekleri ({colors.length})</summary>
        <p className="my-3 text-sm text-steel">Yalnızca renk seçeneği olan ürünlerde kullanın (ör. akrilik boya RAL kodları). Renk kodu boşsa metalik görünüm gösterilir.</p>
        <table className="w-full text-sm">
          <thead className="text-xs text-steel">
            <tr>
              <th className="text-start">Grup</th>
              <th className="text-start">RAL / Kod</th>
              <th className="text-start">Ad</th>
              <th className="text-start">Renk</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {colors.map((c, i) => (
              <tr key={i}>
                <td className="p-1">
                  <input value={c.grup} onChange={(e) => set(i, "grup", e.target.value)} className={input} />
                </td>
                <td className="w-28 p-1">
                  <input value={c.kod ?? ""} onChange={(e) => set(i, "kod", e.target.value)} className={input} />
                </td>
                <td className="p-1">
                  <input value={c.ad} onChange={(e) => set(i, "ad", e.target.value)} className={input} />
                </td>
                <td className="w-32 p-1">
                  <span className="flex items-center gap-2">
                    <input type="color" value={c.renk ?? "#cccccc"} onChange={(e) => set(i, "renk", e.target.value)} className="h-10 w-12 cursor-pointer rounded border border-line" aria-label="Renk" />
                    <span className="font-mono text-xs">{c.renk ?? "—"}</span>
                  </span>
                </td>
                <td className="p-1">
                  <button type="button" onClick={() => onChange(colors.filter((_, j) => j !== i))} className="px-2 text-red-700" aria-label="Rengi sil">
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          onClick={() => onChange([...colors, { grup: colors.at(-1)?.grup ?? "Renkler", kod: null, ad: "", renk: "#cccccc" }])}
          className="mt-2 h-9 rounded-md border border-line px-3 text-sm font-semibold"
        >
          + Renk ekle
        </button>
      </details>
    </section>
  );
}
