"use client";

import { createContext, useContext } from "react";
import type { Messages } from "@/i18n/messages/tr";
import type { Locale } from "@/i18n/config";

const Ctx = createContext<{ locale: Locale; m: Messages } | null>(null);

export function I18nProvider({ locale, m, children }: { locale: Locale; m: Messages; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, m }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n, I18nProvider içinde kullanılmalı");
  return v;
}
