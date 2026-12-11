import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { QuoteForm } from "@/components/forms/QuoteForm";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({ locale, key: "quote", title: m.quote.title, description: m.quote.intro, noindex: true });
}

export default async function QuotePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  return (
    <>
      <PageHero title={m.quote.title} intro={m.quote.intro} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: m.quote.title }]} />
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6">
        <QuoteForm />
      </div>
    </>
  );
}
