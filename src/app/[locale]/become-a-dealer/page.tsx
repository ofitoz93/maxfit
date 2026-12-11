import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { DealerForm } from "@/components/forms/ContactForm";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({ locale, key: "dealer", title: m.dealerApply.title, description: m.dealerApply.intro });
}

export default async function DealerPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  return (
    <>
      <PageHero kicker={m.nav.dealer} title={m.dealerApply.title} intro={m.dealerApply.intro} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: m.dealerApply.title }]} />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1fr_320px] lg:px-6">
        <section className="rounded-xl border border-line bg-paper p-5 sm:p-8">
          <DealerForm />
        </section>
        <aside className="h-fit rounded-xl bg-ink p-6 text-white">
          <p className="font-display text-xl">{m.dealerApply.already}</p>
          <p className="mt-2 text-sm text-white/70">{m.portal.loginIntro}</p>
          <Link href={href(locale, "portal")} className="mt-5 inline-flex h-11 items-center rounded-lg bg-orange px-5 font-bold text-ink hover:bg-orange-hover">
            {m.nav.portal}
          </Link>
        </aside>
      </div>
    </>
  );
}
