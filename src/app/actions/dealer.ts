"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import * as db from "@/lib/db";
import { checkPassword, currentDealer, dealerLogin, endSession, hashPassword } from "@/lib/auth";
import { notify, resolveItems, save } from "@/lib/requests";
import { isLocale } from "@/i18n/config";

export async function loginDealer(input: { email: string; password: string }) {
  const r = z.object({ email: z.string().max(200), password: z.string().max(200) }).safeParse(input);
  if (!r.success) return "invalid" as const;
  return dealerLogin(r.data.email, r.data.password);
}

export async function logoutDealer() {
  await endSession("dealer");
}

export async function sendDealerOrder(input: unknown) {
  const d = await currentDealer();
  if (!d) return { ok: false as const, error: "auth" };
  const r = z
    .object({
      kalemler: z.array(z.object({ variantId: z.string().max(200), adet: z.number().int().min(1).max(99999) })).min(1).max(300),
      mesaj: z.string().trim().max(4000).default(""),
      dil: z.string().default("tr"),
    })
    .safeParse(input);
  if (!r.success) return { ok: false as const, error: "validation" };
  const kalemler = await resolveItems(r.data.kalemler);
  if (!kalemler.length) return { ok: false as const, error: "validation" };
  const req = await save({
    tur: "bayi-siparis",
    dil: isLocale(r.data.dil) ? r.data.dil : "tr",
    ad: d.yetkili,
    firma: d.firma,
    eposta: d.eposta,
    telefon: d.telefon,
    sehir: d.sehir,
    mesaj: r.data.mesaj,
    kalemler,
    dealerId: d.id,
  });
  try {
    await notify(req);
  } catch (e) {
    console.error(e);
  }
  revalidatePath("/", "layout");
  return { ok: true as const };
}

export async function changeDealerPassword(input: { current: string; next: string }) {
  const d = await currentDealer();
  if (!d) return "auth" as const;
  if (typeof input.next !== "string" || input.next.length < 8 || input.next.length > 200) return "short" as const;
  if (!(await checkPassword(String(input.current ?? ""), d.sifreHash))) return "wrong" as const;
  await db.put("dealers", d.id, { ...d, sifreHash: await hashPassword(input.next) });
  return "ok" as const;
}
