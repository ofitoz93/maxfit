import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { pageMeta } from "@/lib/seo";
import { privacy } from "@/content/legal";
import { LegalPage } from "@/components/LegalPage";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = locale === "tr" ? privacy.tr : privacy.en;
  return pageMeta({ locale, key: "privacy", title: d.title, description: d.sections[0].p[0] });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LegalPage locale={locale} doc={privacy} routeKey="privacy" />;
}
