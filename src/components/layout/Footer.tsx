import Link from "next/link";
import Image from "next/image";
import { href, pick, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages/tr";
import type { Category, Settings } from "@/lib/types";
import { telHref, waHref } from "@/lib/contact";
import { IconMail, IconPhone, IconPin, IconWhatsapp } from "../Icons";
import { SocialLinks } from "./SocialLinks";

export function Footer({ locale, m, categories, settings }: { locale: Locale; m: Messages; categories: Category[]; settings: Settings }) {
  const wa = waHref(settings.whatsapp);
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 bg-ink text-white/75">
      <div className="h-1.5 bg-orange" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        <div>
          <Image src="/images/brand/logo-koyu-zemin.png" alt="MAX-FİT" width={2538} height={513} className="h-8 w-auto" sizes="200px" />
          <p className="mt-4 text-sm leading-relaxed">{m.meta.tagline}</p>
          <div className="mt-5">
            <SocialLinks settings={settings} />
          </div>
        </div>
        <div>
          <h2 className="kicker mb-4 text-orange">{m.footer.categories}</h2>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={href(locale, "products", c.slug)} className="hover:text-orange">
                  {pick(c.ad, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="kicker mb-4 text-orange">{m.footer.corporate}</h2>
          <ul className="space-y-2 text-sm">
            {(
              [
                ["about", m.nav.about],
                ["privateLabel", m.nav.privateLabel],
                ["catalogue", m.nav.catalogue],
                ["dealer", m.nav.dealer],
                ["portal", m.nav.portal],
                ["faq", m.nav.faq],
                ["contact", m.nav.contact],
              ] as const
            ).map(([k, label]) => (
              <li key={k}>
                <Link href={href(locale, k)} className="hover:text-orange">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="kicker mb-4 text-orange">{m.footer.contact}</h2>
          <address className="space-y-3 text-sm not-italic">
            <a href={telHref(settings.telefon)} className="flex gap-2 hover:text-orange" dir="ltr">
              <IconPhone className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
              {settings.telefon}
            </a>
            {settings.eposta && (
              <a href={`mailto:${settings.eposta}`} className="flex gap-2 hover:text-orange">
                <IconMail className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                {settings.eposta}
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-orange">
                <IconWhatsapp className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
                {m.common.whatsappWrite}
              </a>
            )}
            <p className="flex gap-2">
              <IconPin className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
              <span>{settings.adres}</span>
            </p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between lg:px-6">
          <p>
            © {year} {settings.unvan || "MAX-FİT"}. {m.footer.rights}
          </p>
          <ul className="flex gap-4">
            <li>
              <Link href={href(locale, "privacy")} className="hover:text-white">
                {m.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={href(locale, "cookies")} className="hover:text-white">
                {m.footer.cookies}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
