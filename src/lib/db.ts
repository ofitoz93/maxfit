import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CollectionName, Collections } from "./types";
import products from "../../seed/snapshot/products.json";
import categories from "../../seed/snapshot/categories.json";
import settings from "../../seed/snapshot/settings.json";
import dealerGroups from "../../seed/snapshot/dealerGroups.json";

/**
 * Basit belge deposu. İki mod:
 *  - Supabase (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY tanımlıysa): "documents" tablosu
 *  - Yerel (geliştirme): .data/<koleksiyon>.json dosyaları
 * Yerel dosya yoksa (ör. veritabanı henüz bağlanmamış canlı site) koda gömülü katalog verisi okunur;
 * böylece site ürünlerle açılır. Canlıda kayıt yapabilmek için Supabase gerekir.
 * Tüm veriler sunucu tarafında okunur/yazılır; tarayıcı veritabanına doğrudan erişmez.
 */

const LOCAL_DIR = path.join(process.cwd(), ".data");
const BUCKET = "uploads";

let client: SupabaseClient | null = null;
export function isSupabase() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
function sb() {
  if (!client) {
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

type Row<C extends CollectionName> = { id: string; data: Collections[C] };

/** Katalogdan üretilmiş başlangıç verisi (seed/snapshot). */
export const SNAPSHOT = { products, categories, settings, dealerGroups } as unknown as {
  [C in "products" | "categories" | "settings" | "dealerGroups"]: Record<string, Collections[C]>;
};

async function readLocal<C extends CollectionName>(col: C): Promise<Record<string, Collections[C]>> {
  try {
    return JSON.parse(await fs.readFile(path.join(LOCAL_DIR, `${col}.json`), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") {
      const snap = (SNAPSHOT as Record<string, unknown>)[col];
      return structuredClone(snap ?? {}) as Record<string, Collections[C]>;
    }
    throw e;
  }
}
async function writeLocal<C extends CollectionName>(col: C, data: Record<string, Collections[C]>) {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  const file = path.join(LOCAL_DIR, `${col}.json`);
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, file);
}

export async function list<C extends CollectionName>(col: C): Promise<Collections[C][]> {
  if (isSupabase()) {
    const out: Collections[C][] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb()
        .from("documents")
        .select("data")
        .eq("collection", col)
        .range(from, from + 999);
      if (error) throw new Error(`DB okuma hatası (${col}): ${error.message}`);
      out.push(...(data ?? []).map((r) => r.data as Collections[C]));
      if (!data || data.length < 1000) break;
    }
    return out;
  }
  return Object.values(await readLocal(col));
}

export async function get<C extends CollectionName>(col: C, id: string): Promise<Collections[C] | null> {
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("documents")
      .select("data")
      .eq("collection", col)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`DB okuma hatası (${col}/${id}): ${error.message}`);
    return (data?.data as Collections[C]) ?? null;
  }
  return (await readLocal(col))[id] ?? null;
}

export async function putMany<C extends CollectionName>(col: C, rows: Row<C>[]) {
  if (rows.length === 0) return;
  if (isSupabase()) {
    const now = new Date().toISOString();
    for (let i = 0; i < rows.length; i += 500) {
      const chunk = rows.slice(i, i + 500).map((r) => ({ collection: col, id: r.id, data: r.data, updated_at: now }));
      const { error } = await sb().from("documents").upsert(chunk, { onConflict: "collection,id" });
      if (error) throw new Error(`DB yazma hatası (${col}): ${error.message}`);
    }
    return;
  }
  const all = await readLocal(col);
  for (const r of rows) all[r.id] = r.data;
  await writeLocal(col, all);
}

export async function put<C extends CollectionName>(col: C, id: string, data: Collections[C]) {
  await putMany(col, [{ id, data }]);
}

export async function remove(col: CollectionName, id: string) {
  if (isSupabase()) {
    const { error } = await sb().from("documents").delete().eq("collection", col).eq("id", id);
    if (error) throw new Error(`DB silme hatası (${col}/${id}): ${error.message}`);
    return;
  }
  const all = await readLocal(col);
  delete all[id];
  await writeLocal(col, all);
}

/** Dosya yükler, herkese açık URL döndürür. */
export async function uploadFile(key: string, bytes: Uint8Array, contentType: string): Promise<string> {
  const safeKey = key.replace(/[^a-zA-Z0-9._/-]/g, "-");
  if (isSupabase()) {
    const { error } = await sb().storage.from(BUCKET).upload(safeKey, bytes, { contentType, upsert: true });
    if (error) throw new Error(`Dosya yükleme hatası: ${error.message}`);
    return sb().storage.from(BUCKET).getPublicUrl(safeKey).data.publicUrl;
  }
  const dest = path.join(process.cwd(), "public", "uploads", safeKey);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, bytes);
  return `/uploads/${safeKey}`;
}
