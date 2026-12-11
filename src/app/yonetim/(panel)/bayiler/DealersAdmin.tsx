"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dealer, DealerGroup } from "@/lib/types";
import { deleteDealer, saveDealer, saveGroups } from "../../actions";

type D = Omit<Dealer, "sifreHash">;
type Form = Partial<D> & { sifre?: string };

const input = "h-10 w-full rounded-md border border-line px-3 text-sm outline-none focus:border-orange";

function randomPassword() {
  const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const b = new Uint32Array(12);
  crypto.getRandomValues(b);
  return [...b].map((x) => a[x % a.length]).join("");
}

export function DealersAdmin({ dealers, groups, prefill }: { dealers: D[]; groups: DealerGroup[]; prefill: Partial<D> | null }) {
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(prefill ? { ...prefill, durum: "aktif", grupId: groups[0]?.id, sifre: "" } : null);
  const [msg, setMsg] = useState("");
  const [g, setG] = useState(groups);
  const [gMsg, setGMsg] = useState("");
  const gname = (id: string) => groups.find((x) => x.id === id)?.ad ?? "—";

  return (
    <div className="grid gap-8 xl:grid-cols-[1fr_380px]">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Bayiler ({dealers.length})</h2>
          <button type="button" onClick={() => setForm({ durum: "aktif", grupId: groups[0]?.id, sifre: "" })} className="rounded-md bg-ink px-3 py-1.5 text-sm font-semibold text-white">
            + Yeni bayi
          </button>
        </div>

        {form && (
          <form
            className="mb-6 rounded-xl border-2 border-orange p-5"
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await saveDealer(form);
              if (r.ok) {
                setMsg(form.sifre ? `Kaydedildi. Şifreyi bayiye iletin: ${form.sifre}` : "Kaydedildi.");
                setForm(null);
                router.replace("/yonetim/bayiler");
                router.refresh();
              } else setMsg(r.error);
            }}
          >
            <h3 className="mb-3 font-bold">{form.id ? "Bayiyi düzenle" : "Yeni bayi hesabı"}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["firma", "Firma *"],
                  ["yetkili", "Yetkili"],
                  ["eposta", "E-posta (giriş adı) *"],
                  ["telefon", "Telefon"],
                  ["sehir", "Şehir / Ülke"],
                ] as const
              ).map(([k, l]) => (
                <label key={k} className="text-sm font-semibold">
                  {l}
                  <input value={(form[k] as string) ?? ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={`${input} mt-1 font-normal`} required={l.endsWith("*")} />
                </label>
              ))}
              <label className="text-sm font-semibold">
                Bayi grubu
                <select value={form.grupId ?? ""} onChange={(e) => setForm({ ...form, grupId: e.target.value })} className={`${input} mt-1 font-normal`}>
                  {groups.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.ad} (%{x.iskonto})
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-semibold">
                Durum
                <select value={form.durum} onChange={(e) => setForm({ ...form, durum: e.target.value as "aktif" })} className={`${input} mt-1 font-normal`}>
                  <option value="aktif">Aktif (giriş yapabilir)</option>
                  <option value="pasif">Pasif (giriş kapalı)</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                {form.id ? "Yeni şifre (boş = değişmez)" : "Şifre * (en az 8 karakter)"}
                <span className="mt-1 flex gap-2">
                  <input value={form.sifre ?? ""} onChange={(e) => setForm({ ...form, sifre: e.target.value })} className={`${input} font-mono font-normal`} autoComplete="new-password" />
                  <button type="button" onClick={() => setForm({ ...form, sifre: randomPassword() })} className="h-10 shrink-0 rounded-md border border-line px-3 text-xs font-semibold">
                    Üret
                  </button>
                </span>
              </label>
            </div>
            <div className="mt-4 flex gap-3">
              <button className="h-10 rounded-md bg-orange px-5 font-bold text-ink">Kaydet</button>
              <button type="button" onClick={() => setForm(null)} className="h-10 px-3 text-sm text-steel underline">
                Vazgeç
              </button>
            </div>
          </form>
        )}
        {msg && <p className="mb-4 rounded-md bg-paper p-3 text-sm font-semibold">{msg}</p>}

        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-ink text-xs text-white">
              <tr>
                {["Firma", "E-posta", "Telefon", "Grup", "Durum", ""].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-start">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dealers.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-steel">
                    Henüz bayi yok. Bayilik başvurularını “Talepler” sayfasından onaylayabilir veya “+ Yeni bayi” ile ekleyebilirsiniz.
                  </td>
                </tr>
              )}
              {dealers.map((d) => (
                <tr key={d.id} className="border-t border-line">
                  <td className="px-3 py-2.5">
                    <strong>{d.firma}</strong>
                    <span className="block text-xs text-steel">
                      {d.yetkili} {d.sehir && `· ${d.sehir}`}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">{d.eposta}</td>
                  <td className="px-3 py-2.5">{d.telefon}</td>
                  <td className="px-3 py-2.5">{gname(d.grupId)}</td>
                  <td className="px-3 py-2.5">{d.durum === "aktif" ? <span className="text-green-800">Aktif</span> : <span className="text-mist">Pasif</span>}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <button type="button" onClick={() => setForm({ ...d, sifre: "" })} className="me-3 font-semibold text-orange-text underline">
                      Düzenle
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm(`${d.firma} bayi hesabı kalıcı olarak silinsin mi? (Girişi kapatmak için “Pasif” yapmanız yeterli.)`)) {
                          await deleteDealer(d.id);
                          router.refresh();
                        }
                      }}
                      className="text-red-700 underline"
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="h-fit rounded-xl border border-line p-5">
        <h2 className="mb-1 font-bold">Bayi grupları</h2>
        <p className="mb-4 text-sm text-steel">Her grubun iskontosu liste fiyatından düşülür. Örn. %15 → 100 TL liste fiyatı bayiye 85 TL görünür.</p>
        <ul className="space-y-2">
          {g.map((x, i) => (
            <li key={i} className="flex items-center gap-2">
              <input value={x.ad} onChange={(e) => setG(g.map((y, j) => (j === i ? { ...y, ad: e.target.value } : y)))} className={input} aria-label="Grup adı" />
              <span className="flex items-center gap-1">
                %
                <input
                  value={x.iskonto}
                  onChange={(e) => setG(g.map((y, j) => (j === i ? { ...y, iskonto: Number(e.target.value.replace(",", ".")) || 0 } : y)))}
                  className={`${input} w-20 text-end`}
                  inputMode="decimal"
                  aria-label="İskonto yüzdesi"
                />
              </span>
              <button
                type="button"
                disabled={dealers.some((d) => d.grupId === x.id)}
                title={dealers.some((d) => d.grupId === x.id) ? "Bu grupta bayi var" : "Grubu sil"}
                onClick={() => setG(g.filter((_, j) => j !== i))}
                className="px-1 text-red-700 disabled:opacity-30"
                aria-label="Grubu sil"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => setG([...g, { id: "", ad: "", iskonto: 0 }])} className="h-9 rounded-md border border-line px-3 text-sm font-semibold">
            + Grup
          </button>
          <button
            type="button"
            onClick={async () => {
              await saveGroups(g);
              setGMsg("Gruplar kaydedildi.");
              router.refresh();
            }}
            className="h-9 rounded-md bg-orange px-4 text-sm font-bold text-ink"
          >
            Grupları kaydet
          </button>
        </div>
        {gMsg && <p className="mt-2 text-sm text-green-800">{gMsg}</p>}
      </section>
    </div>
  );
}
