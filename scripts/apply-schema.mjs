/**
 * supabase/schema.sql dosyasını veritabanına uygular.
 * Kullanım:  DATABASE_URL="postgresql://..." node scripts/apply-schema.mjs
 * (kurulum.ps1 bunu sizin girdiğiniz bağlantı adresiyle otomatik çalıştırır)
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL tanımlı değil.");
  process.exit(1);
}
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sql = readFileSync(path.join(root, "supabase", "schema.sql"), "utf8");
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
try {
  await client.connect();
  await client.query(sql);
  const { rows } = await client.query("select count(*)::int as n from public.documents");
  console.log(`✓ Şema uygulandı (documents tablosunda ${rows[0].n} kayıt var).`);
} catch (e) {
  console.error("✗ Şema uygulanamadı:", e.message);
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
