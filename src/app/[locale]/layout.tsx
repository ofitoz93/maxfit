import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Inter, Kanit, Noto_Kufi_Arabic } from "next/font/google";
import "../globals.css";
import { LOCALES, LOCALE_META, isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getCategories, getSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/defaults";
import { waHref } from "@/lib/contact";
import { I18nProvider } from "@/components/I18nProvider";
import { QuoteProvider } from "@/components/QuoteProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";

const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter", display: "swap" });
const kanit = Kanit({ subsets: ["latin", "latin-ext"], weight: ["700", "800"], style: ["italic", "normal"], variable: "--font-kanit", display: "swap" });
const kufi = Noto_Kufi_Arabic({ subsets: ["arabic"], weight: ["400", "600", "800"], variable: "--font-arabic", display: "swap" });

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `MAX-FİT — ${m.meta.tagline}`, template: "%s | MAX-FİT" },
    description: m.meta.description,
    applicationName: "MAX-FİT",
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: "#17191b", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const meta = LOCALE_META[locale];

  return (
    <html lang={meta.htmlLang} dir={meta.dir} className={`${inter.variable} ${kanit.variable} ${kufi.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <I18nProvider locale={locale} m={m}>
          <QuoteProvider>
            <Header locale={locale} m={m} categories={categories} settings={settings} />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer locale={locale} m={m} categories={categories} settings={settings} />
            <FloatingActions whatsappUrl={waHref(settings.whatsapp)} />
          </QuoteProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
