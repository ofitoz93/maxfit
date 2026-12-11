import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { telHref, waHref } from "@/lib/contact";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/forms/ContactForm";
import { MapEmbed } from "@/components/MapEmbed";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { IconMail, IconPhone, IconPin, IconWhatsapp } from "@/components/Icons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  const s = await getSettings();
  return pageMeta({ locale, key: "contact", title: m.contact.title, description: `${m.contact.intro} ${s.telefon} · ${s.adres}` });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const s = await getSettings();
  const wa = waHref(s.whatsapp);
  const card = "flex gap-4 rounded-xl border border-line p-5";
  return (
    <>
      <PageHero title={m.contact.title} intro={m.contact.intro} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: m.contact.title }]} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1fr_1.2fr] lg:px-6">
        <div className="space-y-4">
          <a href={telHref(s.telefon)} className={`${card} hover:border-orange`}>
            <IconPhone className="h-6 w-6 shrink-0 text-orange" />
            <div>
              <p className="text-sm text-steel">{m.common.phone}</p>
              <p className="text-lg font-bold" dir="ltr">
                {s.telefon}
              </p>
            </div>
          </a>
          {s.eposta && (
            <a href={`mailto:${s.eposta}`} className={`${card} hover:border-orange`}>
              <IconMail className="h-6 w-6 shrink-0 text-orange" />
              <div>
                <p className="text-sm text-steel">{m.common.email}</p>
                <p className="text-lg font-bold break-all">{s.eposta}</p>
              </div>
            </a>
          )}
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={`${card} hover:border-orange`}>
              <IconWhatsapp className="h-6 w-6 shrink-0 text-[#1a9e4b]" />
              <div>
                <p className="text-sm text-steel">{m.common.whatsapp}</p>
                <p className="text-lg font-bold">{m.common.whatsappWrite}</p>
              </div>
            </a>
          )}
          <div className={card}>
            <IconPin className="h-6 w-6 shrink-0 text-orange" />
            <div>
              <p className="text-sm text-steel">{m.common.address}</p>
              <address className="font-semibold not-italic leading-relaxed">{s.adres}</address>
            </div>
          </div>
          {Object.values(s.sosyal).some(Boolean) && (
            <div className="rounded-xl border border-line p-5">
              <p className="mb-3 text-sm text-steel">{m.contact.social}</p>
              <SocialLinks settings={s} dark={false} />
            </div>
          )}
          <MapEmbed query={s.haritaSorgu || s.adres} />
        </div>
        <section className="rounded-xl border border-line bg-paper p-5 sm:p-8" aria-labelledby="cf">
          <h2 id="cf" className="font-display mb-5 text-2xl">
            {m.contact.formTitle}
          </h2>
          <Suspense>
            <ContactForm />
          </Suspense>
        </section>
      </div>
    </>
  );
}
