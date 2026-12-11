import tr, { type Messages } from "./messages/tr";
import en from "./messages/en";
import ar from "./messages/ar";
import ru from "./messages/ru";
import type { Locale } from "./config";

const ALL: Record<Locale, Messages> = { tr, en, ar, ru };

export function getMessages(locale: Locale): Messages {
  return ALL[locale] ?? tr;
}

/** "{n} ürün" gibi yer tutucuları doldurur. */
export function fmt(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

export type { Messages };
export * from "./config";
