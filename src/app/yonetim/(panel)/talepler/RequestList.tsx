"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import type { InboundRequest } from "@/lib/types";
import { updateRequest } from "../../actions";

const TUR: Record<InboundRequest["tur"], string> = { teklif: "Teklif", iletisim: "İletişim", bayilik: "Bayilik başvurusu", "bayi-siparis": "Bayi siparişi" };
const DURUM: Record<InboundRequest["durum"], string> = { yeni: "Yeni", gorusuldu: "Görüşüldü / işlemde", kapandi: "Kapandı" };

function csv(rows: InboundRequest[]) {
  const esc = (s: unknown) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const head = ["Tarih", "Tür", "Durum", "Ad", "Firma", "E-posta", "Telefon", "Şehir", "Dil", "Ürünler", "Mesaj", "Not"];
  const lines = rows.map((r) =>
    [new Date(r.olusturma).toLocaleString("tr-TR"), TUR[r.tur], DURUM[r.durum], r.ad, r.firma, r.eposta, r.telefon, r.sehir, r.dil, r.kalemler.map((k) => `${k.urunAd} ${k.olcu} x${k.adet}`).join(" | "), r.mesaj, r.adminNot]
      .map(esc)
      .join(";"),
  );
  return "﻿" + [head.map(esc).join(";"), ...lines].join("\r\n");
}

export function RequestList({ requests, knownDealerEmails }: { requests: InboundRequest[]; knownDealerEmails: string[] }) {
  const [tur, setTur] = useState("");
  const [durum, setDurum] = useState("");
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  const shown = useMemo(
    () =>
      requests.filter(
        (r) =>
          (!tur || r.tur === tur) &&
          (!durum || r.durum === durum) &&
          (!q || `${r.ad} ${r.firma} ${r.eposta} ${r.telefon} ${r.mesaj}`.toLocaleLowerCase("tr-TR").includes(q.toLocaleLowerCase("tr-TR"))),
      ),
    [requests, tur, durum, q],
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ara…" className="h-9 w-56 rounded-md border border-line px-3 text-sm" />
        <select value={tur} onChange={(e) => setTur(e.target.value)} className="h-9 rounded-md border border-line px-2 text-sm" aria-label="Tür">
          <option value="">Tüm türler</option>
          {Object.entries(TUR).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select value={durum} onChange={(e) => setDurum(e.target.value)} className="h-9 rounded-md border border-line px-2 text-sm" aria-label="Durum">
          <option value="">Tüm durumlar</option>
          {Object.entries(DURUM).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <span className="text-sm text-steel">{shown.length} kayıt</span>
        <button
          type="button"
          onClick={() => {
            const url = URL.createObjectURL(new Blob([csv(shown)], { type: "text/csv;charset=utf-8" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `max-fit-talepler-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="ms-auto h-9 rounded-md border border-line px-3 text-sm font-semibold"
        >
          CSV indir
        </button>
      </div>
      {shown.length === 0 && <p className="rounded-xl bg-paper p-8 text-center text-steel">Kayıt yok.</p>}
      <ul className={`space-y-3 ${pending ? "opacity-60" : ""}`}>
        {shown.map((r) => (
          <li key={r.id} id={r.id} className={`rounded-xl border p-4 ${r.durum === "yeni" ? "border-orange" : "border-line"}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-ink px-2 py-0.5 text-xs font-semibold text-white">{TUR[r.tur]}</span>
              <strong>{r.firma || r.ad}</strong>
              {r.firma && <span className="text-sm text-steel">{r.ad}</span>}
              <span className="text-sm text-mist">{new Date(r.olusturma).toLocaleString("tr-TR")}</span>
              <span className="text-xs text-mist uppercase">{r.dil}</span>
              <select
                value={r.durum}
                onChange={(e) => start(() => updateRequest(r.id, { durum: e.target.value as InboundRequest["durum"] }))}
                className={`ms-auto h-8 rounded-md border px-2 text-sm ${r.durum === "yeni" ? "border-orange bg-orange/10 font-bold" : "border-line"}`}
                aria-label="Durum"
              >
                {Object.entries(DURUM).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <a href={`mailto:${r.eposta}`} className="text-orange-text underline">
                {r.eposta}
              </a>
              <a href={`tel:${r.telefon.replace(/[^\d+]/g, "")}`} className="underline">
                {r.telefon}
              </a>
              {r.sehir && <span>{r.sehir}</span>}
            </p>
            {r.kalemler.length > 0 && (
              <table className="mt-3 w-full max-w-2xl text-sm">
                <tbody>
                  {r.kalemler.map((k) => (
                    <tr key={k.varyantId} className="border-t border-line">
                      <td className="py-1.5">{k.urunAd}</td>
                      <td className="py-1.5 text-steel">{k.olcu}</td>
                      <td className="py-1.5 text-end font-semibold">{k.adet} koli</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {r.mesaj && <p className="mt-3 rounded-md bg-paper p-3 text-sm whitespace-pre-line">{r.mesaj}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                defaultValue={r.adminNot}
                onBlur={(e) => e.target.value !== r.adminNot && start(() => updateRequest(r.id, { adminNot: e.target.value }))}
                placeholder="İç not (yalnızca panelde görünür)…"
                className="h-9 min-w-[240px] flex-1 rounded-md border border-line px-3 text-sm"
              />
              {r.tur === "bayilik" &&
                (knownDealerEmails.includes(r.eposta.toLowerCase()) ? (
                  <span className="text-sm text-green-800">✓ Bayi hesabı açılmış</span>
                ) : (
                  <Link href={`/yonetim/bayiler?talep=${encodeURIComponent(r.id)}`} className="h-9 rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white">
                    Onayla → bayi hesabı aç
                  </Link>
                ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
