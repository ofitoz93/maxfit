import Link from "next/link";
import { jsonLd, abs } from "@/lib/seo";

export type Crumb = { label: string; to?: string };

/** Koyu sayfa başlığı bandı + gezinti yolu (BreadcrumbList yapılandırılmış verisiyle). */
export function PageHero({ kicker, title, intro, crumbs }: { kicker?: string; title: string; intro?: string; crumbs: Crumb[] }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.to ? { item: abs(c.to) } : {}),
    })),
  };
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute inset-y-0 end-0 w-1/2 bg-[linear-gradient(115deg,transparent_0%,transparent_55%,rgba(242,121,22,0.14)_55%,rgba(242,121,22,0.14)_62%,transparent_62%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-white/60">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={i} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden className="text-orange rtl:rotate-180">›</span>}
                {c.to && i < crumbs.length - 1 ? (
                  <Link href={c.to} className="hover:text-white">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={i === crumbs.length - 1 ? "page" : undefined} className="text-white/85">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        {kicker && <p className="kicker mb-2 text-orange">{kicker}</p>}
        <h1 className="font-display max-w-4xl text-3xl leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">{intro}</p>}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </section>
  );
}
