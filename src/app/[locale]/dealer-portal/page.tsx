import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale, pick } from "@/i18n/config";
import { fmt, getMessages } from "@/i18n";
import * as db from "@/lib/db";
import { currentDealer } from "@/lib/auth";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { DealerLogin } from "@/components/portal/DealerLogin";
import { PortalTools, PriceList, type PriceRow } from "@/components/portal/PriceList";

type Props = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMeta({ locale, key: "portal", title: m.portal.title, description: m.portal.loginIntro, noindex: true });
}

export default async function PortalPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const m = getMessages(locale);
  const [dealer, settings] = await Promise.all([currentDealer(), getSettings()]);
  const crumbs = [{ label: m.nav.home, to: href(locale, "home") }, { label: m.portal.title }];

  if (!dealer) {
    return (
      <>
        <PageHero title={m.portal.loginTitle} intro={m.portal.loginIntro} crumbs={crumbs} />
        <div className="mx-auto grid max-w-4xl gap-8 px-4 py-12 md:grid-cols-[1fr_280px] lg:px-6">
          <section className="rounded-xl border border-line p-6 sm:p-8">
            <DealerLogin />
            <p className="mt-5 text-sm text-steel">{fmt(m.portal.forgot, { phone: settings.telefon })}</p>
          </section>
          <aside className="h-fit rounded-xl bg-paper p-6">
            <p className="font-semibold">{m.portal.notDealer}</p>
            <Link href={href(locale, "dealer")} className="mt-3 inline-block font-bold text-orange-text underline">
              {m.home.dealerCta} →
            </Link>
          </aside>
        </div>
      </>
    );
  }

  const [products, cats, groups, requests] = await Promise.all([getProducts(), getCategories(), db.list("dealerGroups"), db.list("requests")]);
  const group = groups.find((g) => g.id === dealer.grupId);
  const discount = group?.iskonto ?? 0;
  const catName = new Map(cats.map((c) => [c.slug, pick(c.ad, locale)]));
  const catOrder = new Map(cats.map((c) => [c.slug, c.sira]));
  const rows: PriceRow[] = [...products]
    .sort((a, b) => (catOrder.get(a.kategori) ?? 0) - (catOrder.get(b.kategori) ?? 0) || a.sira - b.sira)
    .flatMap((p) =>
      p.varyantlar.map((v) => ({
        variantId: v.id,
        product: pick(p.ad, locale),
        category: p.kategori,
        categoryName: catName.get(p.kategori) ?? p.kategori,
        name: v.ad,
        size: [v.olcu, v.ozellik].filter(Boolean).join(" – "),
        pack: v.koliAdet == null ? "—" : `${v.koliAdet} ${m.common.unit[v.koliBirim]}`,
        code: v.urunKodu ?? "",
        list: v.fiyat,
        net: v.fiyat == null ? null : Math.round(v.fiyat * (1 - discount / 100) * 100) / 100,
      })),
    );
  const mine = requests.filter((r) => r.dealerId === dealer.id).sort((a, b) => b.olusturma.localeCompare(a.olusturma));
  const df = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : locale, { dateStyle: "medium", timeStyle: "short" });

  return (
    <>
      <PageHero kicker={m.portal.title} title={fmt(m.portal.welcome, { name: dealer.firma })} crumbs={crumbs} />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_300px] lg:px-6">
        <PriceList rows={rows} currency={settings.paraBirimi || "TRY"} discount={discount} />
        <aside className="space-y-6">
          <div className="rounded-xl bg-ink p-5 text-white">
            <p className="text-sm text-white/60">{m.portal.group}</p>
            <p className="font-display text-xl">{group?.ad ?? "—"}</p>
            <p className="mt-2 text-sm text-white/60">{m.portal.discount}</p>
            <p className="font-display text-2xl text-orange">%{discount}</p>
          </div>
          <section className="rounded-xl border border-line p-4">
            <h2 className="font-display mb-3 text-lg">{m.portal.myRequests}</h2>
            {mine.length === 0 ? (
              <p className="text-sm text-steel">{m.portal.noRequests}</p>
            ) : (
              <ul className="space-y-3">
                {mine.slice(0, 20).map((r) => (
                  <li key={r.id} className="border-b border-line pb-3 text-sm last:border-0">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold">{df.format(new Date(r.olusturma))}</span>
                      <span className="rounded bg-paper px-2 py-0.5 text-xs font-semibold">{m.portal.status[r.durum]}</span>
                    </div>
                    <p className="text-steel">
                      {r.kalemler.length} {m.portal.items.toLocaleLowerCase()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <PortalTools />
        </aside>
      </div>
    </>
  );
}
