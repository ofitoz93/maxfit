"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Panelin elektronik tablo bileşeni.
 * - Hücreye tıklayıp doğrudan düzenleme (değişen hücreler turuncu işaretlenir)
 * - Satır seçip toplu değişiklik (sayılarda = / % / + işlemleri)
 * - Arama, grup ve durum filtreleri
 * - "Kaydet" ile tüm değişiklikler tek seferde sunucuya gönderilir
 */

export type GridCol = {
  key: string;
  label: string;
  type: "text" | "longtext" | "number" | "select" | "checkbox" | "readonly" | "image";
  options?: { value: string; label: string }[];
  width?: number;
  bulk?: boolean; // toplu değişiklikte seçilebilir
  sticky?: boolean;
};
export type GridRow = {
  id: string;
  values: Record<string, string | number | boolean | null>;
  search: string;
  group?: string;
  flags?: string[];
  link?: string;
  sub?: string; // satır başlığı altındaki küçük açıklama
};
export type Patch = { id: string; key: string; value: string | number | boolean | null };
export type SaveResult = { ok: true; count: number } | { ok: false; error: string };

type Val = GridRow["values"][string];

const fold = (s: string) =>
  s
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i");

export function DataGrid({
  cols,
  rows,
  save,
  groups,
  groupLabel = "Kategori",
  groupAllLabel = "Tüm kategoriler",
  flagFilters = [],
  linkLabel = "Düzenle",
  emptyText = "Kayıt yok.",
  toolbar,
  initialFlag = "",
}: {
  cols: GridCol[];
  rows: GridRow[];
  save: (patches: Patch[]) => Promise<SaveResult>;
  groups?: { value: string; label: string }[];
  groupLabel?: string;
  groupAllLabel?: string;
  flagFilters?: { id: string; label: string }[];
  linkLabel?: string;
  emptyText?: string;
  toolbar?: React.ReactNode;
  initialFlag?: string;
}) {
  const router = useRouter();
  const [edits, setEdits] = useState<Record<string, Record<string, Val>>>({});
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [flag, setFlag] = useState(initialFlag);
  const [msg, setMsg] = useState<{ t: "ok" | "err"; s: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [bulkKey, setBulkKey] = useState("");
  const [bulkOp, setBulkOp] = useState<"=" | "%" | "+">("=");
  const [bulkVal, setBulkVal] = useState("");

  const dirtyCount = Object.values(edits).reduce((n, e) => n + Object.keys(e).length, 0);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => {
      if (dirtyCount) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirtyCount]);

  const shown = useMemo(() => {
    const f = fold(q.trim());
    return rows.filter(
      (r) => (!f || fold(r.search).includes(f)) && (!group || r.group === group) && (!flag || (flag === "__dirty" ? !!edits[r.id] : r.flags?.includes(flag))),
    );
  }, [rows, q, group, flag, edits]);

  const value = (r: GridRow, k: string): Val => (edits[r.id] && k in edits[r.id] ? edits[r.id][k] : r.values[k]);

  function setCell(r: GridRow, k: string, v: Val) {
    setEdits((prev) => {
      const next = { ...prev, [r.id]: { ...(prev[r.id] ?? {}) } };
      const orig = r.values[k];
      if ((orig ?? "") === (v ?? "") || (orig === null && v === "")) delete next[r.id][k];
      else next[r.id][k] = v;
      if (!Object.keys(next[r.id]).length) delete next[r.id];
      return next;
    });
  }

  const bulkCols = cols.filter((c) => c.bulk);
  const bulkCol = bulkCols.find((c) => c.key === bulkKey);

  function applyBulk() {
    if (!bulkCol) return;
    const targets = rows.filter((r) => sel.has(r.id));
    for (const r of targets) {
      let v: Val;
      if (bulkCol.type === "checkbox") v = bulkVal === "true";
      else if (bulkCol.type === "number") {
        const cur = Number(value(r, bulkCol.key));
        const n = Number(bulkVal.replace(",", "."));
        if (bulkVal.trim() === "" && bulkOp === "=") v = null;
        else if (Number.isNaN(n)) continue;
        else if (bulkOp === "=") v = n;
        else if (value(r, bulkCol.key) == null || Number.isNaN(cur)) continue;
        else if (bulkOp === "%") v = Math.round(cur * (1 + n / 100) * 100) / 100;
        else v = Math.round((cur + n) * 100) / 100;
      } else v = bulkVal;
      setCell(r, bulkCol.key, v);
    }
    setMsg({ t: "ok", s: `${targets.length} satıra uygulandı. Kalıcı olması için “Kaydet”e basın.` });
  }

  async function doSave() {
    const patches: Patch[] = [];
    for (const [id, e] of Object.entries(edits)) for (const [key, v] of Object.entries(e)) patches.push({ id, key, value: v });
    if (!patches.length) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await save(patches);
      if (r.ok) {
        setEdits({});
        setMsg({ t: "ok", s: `${r.count} kayıt güncellendi. Site yenilendi.` });
        router.refresh();
      } else setMsg({ t: "err", s: r.error });
    } catch (e) {
      setMsg({ t: "err", s: "Kaydedilemedi: " + (e instanceof Error ? e.message : String(e)) });
    } finally {
      setBusy(false);
    }
  }

  const allShownSelected = shown.length > 0 && shown.every((r) => sel.has(r.id));

  return (
    <div>
      {/* Araç çubuğu */}
      <div className="sticky top-0 z-20 -mx-4 mb-3 flex flex-wrap items-center gap-2 border-b border-line bg-white/95 px-4 py-3 backdrop-blur">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ara…"
          className="h-9 w-56 rounded-md border border-line px-3 text-sm outline-none focus:border-orange"
        />
        {groups && (
          <select value={group} onChange={(e) => setGroup(e.target.value)} className="h-9 rounded-md border border-line px-2 text-sm" aria-label={groupLabel}>
            <option value="">{groupAllLabel}</option>
            {groups.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        )}
        <select value={flag} onChange={(e) => setFlag(e.target.value)} className="h-9 rounded-md border border-line px-2 text-sm" aria-label="Durum filtresi">
          <option value="">Tüm kayıtlar</option>
          {flagFilters.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
          <option value="__dirty">Değiştirilmiş (kaydedilmemiş)</option>
        </select>
        <span className="text-sm text-steel">
          {shown.length} / {rows.length}
        </span>
        {toolbar}
        <div className="ms-auto flex items-center gap-2">
          {dirtyCount > 0 && (
            <button type="button" onClick={() => setEdits({})} className="h-9 rounded-md px-3 text-sm text-steel hover:bg-paper">
              Değişiklikleri geri al
            </button>
          )}
          <button
            type="button"
            onClick={doSave}
            disabled={!dirtyCount || busy}
            className="h-9 rounded-md bg-orange px-4 text-sm font-bold text-ink hover:bg-orange-hover disabled:opacity-40"
          >
            {busy ? "Kaydediliyor…" : `Kaydet${dirtyCount ? ` (${dirtyCount})` : ""}`}
          </button>
        </div>
        {msg && <p className={`w-full text-sm font-semibold ${msg.t === "ok" ? "text-green-800" : "text-red-700"}`}>{msg.s}</p>}
      </div>

      {/* Toplu değişiklik */}
      {sel.size > 0 && bulkCols.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-orange/50 bg-orange/10 p-3 text-sm">
          <strong>{sel.size} satır seçili.</strong>
          <span>Toplu değiştir:</span>
          <select
            value={bulkKey}
            onChange={(e) => {
              setBulkKey(e.target.value);
              setBulkVal("");
              setBulkOp("=");
            }}
            className="h-9 rounded-md border border-line bg-white px-2"
          >
            <option value="">Alan seçin…</option>
            {bulkCols.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
          {bulkCol?.type === "number" && (
            <select value={bulkOp} onChange={(e) => setBulkOp(e.target.value as "=")} className="h-9 rounded-md border border-line bg-white px-2" aria-label="İşlem">
              <option value="=">Değer ata (=)</option>
              <option value="%">Yüzde değiştir (%)</option>
              <option value="+">Ekle / çıkar (+)</option>
            </select>
          )}
          {bulkCol &&
            (bulkCol.type === "checkbox" ? (
              <select value={bulkVal} onChange={(e) => setBulkVal(e.target.value)} className="h-9 rounded-md border border-line bg-white px-2">
                <option value="">Seçin…</option>
                <option value="true">Evet</option>
                <option value="false">Hayır</option>
              </select>
            ) : bulkCol.type === "select" ? (
              <select value={bulkVal} onChange={(e) => setBulkVal(e.target.value)} className="h-9 rounded-md border border-line bg-white px-2">
                <option value="">Seçin…</option>
                {bulkCol.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={bulkVal}
                onChange={(e) => setBulkVal(e.target.value)}
                placeholder={bulkCol.type === "number" ? (bulkOp === "%" ? "ör. 10 veya -5" : bulkOp === "+" ? "ör. 2,5" : "boş = temizle") : "yeni değer"}
                inputMode={bulkCol.type === "number" ? "decimal" : undefined}
                className="h-9 w-48 rounded-md border border-line bg-white px-2"
              />
            ))}
          <button
            type="button"
            onClick={applyBulk}
            disabled={!bulkCol || (bulkCol.type !== "text" && bulkCol.type !== "number" && bulkVal === "")}
            className="h-9 rounded-md bg-ink px-4 font-semibold text-white disabled:opacity-40"
          >
            Uygula
          </button>
          <button type="button" onClick={() => setSel(new Set())} className="h-9 px-2 text-steel underline">
            Seçimi kaldır
          </button>
        </div>
      )}

      {/* Tablo */}
      <div className="overflow-auto rounded-lg border border-line" style={{ maxHeight: "calc(100vh - 210px)" }}>
        <table className="w-max min-w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-ink text-start text-xs text-white">
            <tr>
              <th className="sticky start-0 z-10 w-10 bg-ink px-2 py-2.5">
                <input
                  type="checkbox"
                  aria-label="Görünen tüm satırları seç"
                  checked={allShownSelected}
                  onChange={() =>
                    setSel((s) => {
                      const n = new Set(s);
                      if (allShownSelected) shown.forEach((r) => n.delete(r.id));
                      else shown.forEach((r) => n.add(r.id));
                      return n;
                    })
                  }
                />
              </th>
              {cols.map((c) => (
                <th key={c.key} className="px-2 py-2.5 text-start font-semibold whitespace-nowrap" style={{ minWidth: c.width }}>
                  {c.label}
                </th>
              ))}
              <th className="px-2 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr>
                <td colSpan={cols.length + 2} className="p-6 text-center text-steel">
                  {emptyText}
                </td>
              </tr>
            )}
            {shown.map((r) => (
              <tr key={r.id} className={`border-t border-line ${sel.has(r.id) ? "bg-orange/5" : "hover:bg-paper/60"}`}>
                <td className="sticky start-0 bg-inherit px-2 py-1">
                  <input
                    type="checkbox"
                    aria-label="Satırı seç"
                    checked={sel.has(r.id)}
                    onChange={() =>
                      setSel((s) => {
                        const n = new Set(s);
                        if (n.has(r.id)) n.delete(r.id);
                        else n.add(r.id);
                        return n;
                      })
                    }
                  />
                </td>
                {cols.map((c) => {
                  const v = value(r, c.key);
                  const dirty = !!edits[r.id] && c.key in edits[r.id];
                  const cls = `w-full rounded border px-2 py-1.5 outline-none focus:border-orange focus:bg-white ${
                    dirty ? "border-orange bg-orange/10" : "border-transparent bg-transparent hover:border-line"
                  }`;
                  return (
                    <td key={c.key} className="px-1 py-1 align-top" style={{ minWidth: c.width }}>
                      {c.type === "image" ? (
                        v ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={String(v)} alt="" className="h-10 w-10 rounded bg-paper object-contain" loading="lazy" />
                        ) : (
                          <span className="grid h-10 w-10 place-items-center rounded bg-paper text-[10px] text-mist">yok</span>
                        )
                      ) : c.type === "readonly" ? (
                        <span className="block px-2 py-1.5 text-steel">{v === null || v === "" ? "—" : String(v)}</span>
                      ) : c.type === "checkbox" ? (
                        <span className={`flex justify-center rounded py-1.5 ${dirty ? "bg-orange/20" : ""}`}>
                          <input type="checkbox" checked={!!v} onChange={(e) => setCell(r, c.key, e.target.checked)} aria-label={c.label} className="h-4 w-4 accent-[#f27916]" />
                        </span>
                      ) : c.type === "select" ? (
                        <select value={String(v ?? "")} onChange={(e) => setCell(r, c.key, e.target.value)} className={cls} aria-label={c.label}>
                          {c.options?.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : c.type === "longtext" ? (
                        <textarea
                          value={String(v ?? "")}
                          onChange={(e) => setCell(r, c.key, e.target.value)}
                          rows={2}
                          className={`${cls} resize-y`}
                          aria-label={c.label}
                        />
                      ) : (
                        <input
                          value={v === null || v === undefined ? "" : String(v)}
                          inputMode={c.type === "number" ? "decimal" : undefined}
                          onChange={(e) => {
                            if (c.type === "number") {
                              const raw = e.target.value.replace(",", ".");
                              if (raw === "") return setCell(r, c.key, null);
                              if (!/^-?\d*\.?\d*$/.test(raw)) return;
                              setCell(r, c.key, raw.endsWith(".") ? (raw as unknown as number) : Number(raw));
                            } else setCell(r, c.key, e.target.value);
                          }}
                          className={`${cls} ${c.type === "number" ? "text-end tabular-nums" : ""}`}
                          aria-label={c.label}
                        />
                      )}
                      {c.sticky && r.sub && <span className="block px-2 text-[11px] text-mist">{r.sub}</span>}
                    </td>
                  );
                })}
                <td className="px-2 py-1 whitespace-nowrap">
                  {r.link && (
                    <Link href={r.link} className="text-xs font-semibold text-orange-text hover:underline">
                      {linkLabel} →
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-mist">İpucu: Satırları seçip yukarıdaki “Toplu değiştir” çubuğuyla aynı değeri hepsine uygulayabilirsiniz. Değişiklikler “Kaydet”e basana kadar siteye yansımaz.</p>
    </div>
  );
}
