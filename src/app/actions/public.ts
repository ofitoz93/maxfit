"use server";

import { z } from "zod";
import { isLocale } from "@/i18n/config";
import { notify, resolveItems, save } from "@/lib/requests";

const str = (max: number) => z.string().trim().max(max);
const base = z.object({
  ad: str(120).min(2),
  firma: str(160).default(""),
  eposta: z.string().trim().max(160).email(),
  telefon: str(40).min(7),
  sehir: str(120).default(""),
  mesaj: str(4000).default(""),
  dil: z.string().default("tr"),
  onay: z.literal(true),
  // Spam koruması: gizli alan boş olmalı, form en az 2 sn açık kalmış olmalı
  website: z.string().max(0).optional().default(""),
  t: z.number().optional(),
});

const quoteSchema = base.extend({
  kalemler: z
    .array(z.object({ variantId: str(200), adet: z.number().int().min(1).max(99999) }))
    .min(1)
    .max(200),
});
const dealerSchema = base.extend({ firma: str(160).min(2), vergi: str(120).default(""), faaliyet: str(200).default("") });
const contactSchema = base.extend({ konu: str(200).default("") });

export type FormResult = { ok: true } | { ok: false; error: "validation" | "server"; fields?: string[] };

function tooFast(t?: number) {
  return typeof t === "number" && Date.now() - t < 2000;
}

function invalid(e: z.ZodError): FormResult {
  return { ok: false, error: "validation", fields: [...new Set(e.issues.map((i) => String(i.path[0])))] };
}

export async function submitQuote(input: unknown): Promise<FormResult> {
  const r = quoteSchema.safeParse(input);
  if (!r.success) return invalid(r.error);
  if (r.data.website || tooFast(r.data.t)) return { ok: true }; // bot: sessizce yut
  try {
    const kalemler = await resolveItems(r.data.kalemler);
    if (!kalemler.length) return { ok: false, error: "validation", fields: ["kalemler"] };
    const req = await save({ tur: "teklif", dil: isLocale(r.data.dil) ? r.data.dil : "tr", ...pickContact(r.data), kalemler });
    await notify(req);
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "server" };
  }
}

export async function submitContact(input: unknown): Promise<FormResult> {
  const r = contactSchema.safeParse(input);
  if (!r.success) return invalid(r.error);
  if (r.data.website || tooFast(r.data.t)) return { ok: true };
  try {
    const c = pickContact(r.data);
    const req = await save({
      tur: "iletisim",
      dil: isLocale(r.data.dil) ? r.data.dil : "tr",
      ...c,
      mesaj: r.data.konu ? `Konu: ${r.data.konu}\n\n${c.mesaj}` : c.mesaj,
      kalemler: [],
    });
    await notify(req);
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "server" };
  }
}

export async function submitDealerApplication(input: unknown): Promise<FormResult> {
  const r = dealerSchema.safeParse(input);
  if (!r.success) return invalid(r.error);
  if (r.data.website || tooFast(r.data.t)) return { ok: true };
  try {
    const c = pickContact(r.data);
    const extra = [r.data.vergi && `Vergi: ${r.data.vergi}`, r.data.faaliyet && `Faaliyet: ${r.data.faaliyet}`].filter(Boolean).join("\n");
    const req = await save({
      tur: "bayilik",
      dil: isLocale(r.data.dil) ? r.data.dil : "tr",
      ...c,
      mesaj: [extra, c.mesaj].filter(Boolean).join("\n\n"),
      kalemler: [],
    });
    await notify(req);
    return { ok: true };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "server" };
  }
}

function pickContact(d: z.infer<typeof base>) {
  return { ad: d.ad, firma: d.firma, eposta: d.eposta, telefon: d.telefon, sehir: d.sehir, mesaj: d.mesaj };
}
