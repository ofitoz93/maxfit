"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { fold, formatPrice } from "@/lib/text";
import { changeDealerPassword, logoutDealer, sendDealerOrder } from "@/app/actions/dealer";
import { useI18n } from "../I18nProvider";

export type PriceRow = {
  variantId: string;
  product: string;
  category: string;
  categoryName: string;
  name: string;
  size: string;
  pack: string;
  code: string;
  list: number | null;
  net: number | null;
};

export function PriceList({ rows, currency, discount }: { rows: PriceRow[]; currency: string; discount: number }) {
  const { locale, m } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const nf = locale === "tr" ? "tr-TR" : locale === "ru" ? "ru-RU" : locale === "ar" ? "ar-EG" : "en-GB";
  const money = (n: number | null) => (n == null ? m.portal.noPrice : formatPrice(n, currency, nf));

  const shown = useMemo(() => {
    const f = fold(q);
    return f ? rows.filter((r) => fold(`${r.product} ${r.name} ${r.size} ${r.code} ${r.categoryName}`).includes(f)) : rows;
  }, [q, rows]);
  const chosen = rows.filter((r) => (qty[r.variantId] ?? 0) > 0);
  const total = chosen.reduce((s, r) => s + (r.net ?? 0) * (qty[r.variantId] ?? 0), 0);
  const hasUnpriced = chosen.some((r) => r.net == null);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={m.common.searchPlaceholder}
          aria-label={m.common.search}
          className="h-11 min-w-0 flex-1 rounded-lg border border-line px-3.5 outline-none focus:border-orange"
        />
        <button type="button" onClick={() => window.print()} className="h-11 rounded-lg border border-line px-4 font-semibold hover:border-ink">
          {m.portal.print}
        </button>
      </div>
      <p className="mb-3 text-sm text-steel">
        {m.portal.priceNote} {discount > 0 && `${m.portal.discount}: %${discount}`}
      </p>

      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-ink text-[0.7rem] uppercase tracking-wider text-white">
            <tr>
              <th className="px-3 py-3 text-start">{m.common.productName}</th>
              <th className="px-3 py-3 text-start">{m.common.volume}</th>
              <th className="px-3 py-3 text-end">{m.common.box}</th>
              <th className="px-3 py-3 text-end">{m.portal.listPrice}</th>
              <th className="px-3 py-3 text-end">{m.portal.yourPrice}</th>
              <th className="px-3 py-3 text-end print:hidden">{m.common.packQty}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r, i) => {
              const head = i === 0 || r.category !== shown[i - 1].category;
              return [
                head ? (
                  <tr key={`h-${r.category}`} className="bg-paper">
                    <th colSpan={6} className="px-3 py-2 text-start text-xs font-bold tracking-wider text-orange-text uppercase">
                      {r.categoryName}
                    </th>
                  </tr>
                ) : null,
                <tr key={r.variantId} className="border-t border-line">
                  <td className="px-3 py-2.5">
                    <span className="font-semibold">{r.product}</span>
                    {r.code && <span className="block text-xs text-mist">{r.code}</span>}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap" dir="ltr">
                    {r.size}
                  </td>
                  <td className="px-3 py-2.5 text-end whitespace-nowrap">{r.pack}</td>
                  <td className="px-3 py-2.5 text-end whitespace-nowrap text-steel">{r.list == null ? "—" : formatPrice(r.list, currency, nf)}</td>
                  <td className="px-3 py-2.5 text-end font-bold whitespace-nowrap">{money(r.net)}</td>
                  <td className="px-3 py-2.5 text-end print:hidden">
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={qty[r.variantId] ?? ""}
                      onChange={(e) => setQty((s) => ({ ...s, [r.variantId]: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))}
                      aria-label={`${m.common.packQty}: ${r.product} ${r.size}`}
                      className="h-9 w-20 rounded-md border border-line px-2 text-end outline-none focus:border-orange"
                    />
                  </td>
                </tr>,
              ];
            })}
          </tbody>
        </table>
      </div>

      <section className="sticky bottom-0 mt-6 rounded-xl border border-line bg-white p-4 shadow-lg print:hidden" aria-label={m.portal.orderTitle}>
        {state === "sent" ? (
          <p role="status" className="font-bold text-green-800">
            ✓ {m.portal.orderSent}
          </p>
        ) : (
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-[200px] flex-1">
              <p className="font-display text-lg">{m.portal.orderTitle}</p>
              <p className="text-sm text-steel">
                {chosen.length ? `${chosen.length} ${m.portal.items.toLocaleLowerCase(nf)} · ${m.portal.total}: ${formatPrice(total, currency, nf)}${hasUnpriced ? " +" : ""}` : m.portal.orderHint}
              </p>
            </div>
            <label className="min-w-[200px] flex-1 text-sm">
              <span className="sr-only">{m.portal.note}</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={m.portal.note} className="h-11 w-full rounded-lg border border-line px-3 outline-none focus:border-orange" />
            </label>
            <button
              type="button"
              disabled={!chosen.length || state === "busy"}
              onClick={async () => {
                setState("busy");
                const r = await sendDealerOrder({ kalemler: chosen.map((c) => ({ variantId: c.variantId, adet: qty[c.variantId] })), mesaj: note, dil: locale });
                if (r.ok) {
                  setState("sent");
                  setQty({});
                  router.refresh();
                } else setState("error");
              }}
              className="h-11 rounded-lg bg-orange px-6 font-bold text-ink hover:bg-orange-hover disabled:opacity-50"
            >
              {state === "busy" ? m.common.sending : m.portal.sendOrder}
            </button>
            {state === "error" && <p className="w-full text-sm font-semibold text-red-700">{m.common.error}</p>}
          </div>
        )}
      </section>
    </div>
  );
}

export function PortalTools() {
  const { m } = useI18n();
  const router = useRouter();
  const [msg, setMsg] = useState("");
  return (
    <div className="space-y-4 print:hidden">
      <details className="rounded-xl border border-line p-4">
        <summary className="cursor-pointer font-semibold">{m.portal.changePassword}</summary>
        <form
          className="mt-3 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const r = await changeDealerPassword({ current: String(fd.get("cur")), next: String(fd.get("new")) });
            setMsg(r === "ok" ? m.portal.saved : r === "wrong" ? m.portal.wrongPassword : r === "short" ? m.portal.newPassword : m.common.error);
            if (r === "ok") e.currentTarget.reset();
          }}
        >
          <label className="block text-sm">
            {m.portal.currentPassword}
            <input name="cur" type="password" required autoComplete="current-password" className="mt-1 h-10 w-full rounded-md border border-line px-3" />
          </label>
          <label className="block text-sm">
            {m.portal.newPassword}
            <input name="new" type="password" required minLength={8} autoComplete="new-password" className="mt-1 h-10 w-full rounded-md border border-line px-3" />
          </label>
          <button className="h-10 rounded-md bg-ink px-4 font-semibold text-white">{m.portal.save}</button>
          {msg && (
            <p role="status" className="text-sm">
              {msg}
            </p>
          )}
        </form>
      </details>
      <button
        type="button"
        onClick={async () => {
          await logoutDealer();
          router.refresh();
        }}
        className="h-10 w-full rounded-lg border border-line font-semibold hover:border-ink"
      >
        {m.portal.logout}
      </button>
    </div>
  );
}
