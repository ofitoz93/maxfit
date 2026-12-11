"use client";

import { useState } from "react";
import { useI18n } from "./I18nProvider";
import { IconPin } from "./Icons";

/** Google Haritalar yalnızca kullanıcı tıklayınca yüklenir (çerez onayı gerektirmeden önce üçüncü taraf yüklenmez). */
export function MapEmbed({ query }: { query: string }) {
  const { locale, m } = useI18n();
  const [show, setShow] = useState(false);
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=${locale}&output=embed`;
  if (show) {
    return <iframe title={m.contact.mapTitle} src={src} className="h-80 w-full rounded-xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />;
  }
  return (
    <div className="grid h-80 place-items-center rounded-xl bg-ink-2 p-6 text-center text-white">
      <div>
        <IconPin className="mx-auto h-10 w-10 text-orange" />
        <button type="button" onClick={() => setShow(true)} className="mt-4 rounded-lg bg-orange px-5 py-2.5 font-bold text-ink hover:bg-orange-hover">
          {m.contact.mapButton}
        </button>
        <p className="mx-auto mt-3 max-w-xs text-xs text-white/60">{m.contact.mapNote}</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-xs text-white/80 underline"
        >
          Google Maps ↗
        </a>
      </div>
    </div>
  );
}
