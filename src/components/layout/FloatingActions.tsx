"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { href } from "@/i18n/config";
import { useI18n } from "../I18nProvider";
import { IconWhatsapp } from "../Icons";

/** Sabit WhatsApp butonu + çerez bildirimi. */
export function FloatingActions({ whatsappUrl }: { whatsappUrl: string | null }) {
  const { locale, m } = useI18n();
  const [showCookie, setShowCookie] = useState(false);

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tarayıcı depolamasından okuma
      setShowCookie(localStorage.getItem("mf_cookie_ok") !== "1");
    } catch {
      setShowCookie(false);
    }
  }, []);

  return (
    <>
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={m.common.whatsappWrite}
          className="no-print fixed bottom-5 end-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white/70 transition hover:scale-105"
        >
          <IconWhatsapp className="h-7 w-7" />
        </a>
      )}
      {showCookie && (
        <div role="region" aria-label="Çerez bildirimi" className="no-print fixed inset-x-3 bottom-3 z-40 mx-auto max-w-3xl rounded-lg bg-ink-2 p-4 text-sm text-white shadow-2xl ring-1 ring-white/10 sm:flex sm:items-center sm:gap-4">
          <p className="flex-1 leading-relaxed text-white/85">
            {m.cookie.text}{" "}
            <Link href={href(locale, "cookies")} className="font-semibold text-orange underline underline-offset-2">
              {m.cookie.more}
            </Link>
          </p>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem("mf_cookie_ok", "1");
              } catch {}
              setShowCookie(false);
            }}
            className="mt-3 w-full rounded-md bg-orange px-5 py-2.5 font-bold text-ink hover:bg-orange-hover sm:mt-0 sm:w-auto"
          >
            {m.cookie.ok}
          </button>
        </div>
      )}
    </>
  );
}
