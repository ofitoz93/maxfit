import Link from "next/link";
import Image from "next/image";
import { href, type Locale } from "@/i18n/config";
import type { ProductCardData } from "@/lib/view";

export function ProductCard({ p, locale, cta, eager = false }: { p: ProductCardData; locale: Locale; cta: string; eager?: boolean }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white transition hover:-translate-y-0.5 hover:border-orange/60 hover:shadow-xl">
      <div className="border-b border-line bg-ink px-3 py-2.5 text-center">
        <h3 className="font-display text-[0.95rem] leading-snug text-white sm:text-[1.02rem]">
          <Link href={href(locale, "product", p.slug)} className="after:absolute after:inset-0 focus:outline-none">
            {p.name}
          </Link>
        </h3>
      </div>
      <div className="product-stage relative aspect-[4/5] overflow-hidden">
        {p.image ? (
          <Image
            src={p.image}
            alt={p.name}
            fill
            sizes="(min-width:1280px) 280px, (min-width:768px) 30vw, 46vw"
            className="object-contain p-5 transition duration-300 group-hover:scale-[1.04]"
            loading={eager ? "eager" : "lazy"}
          />
        ) : null}
        <span className="absolute start-3 top-3 rounded bg-ink/90 px-2 py-1 text-[0.68rem] font-semibold uppercase tracking-wide text-white">
          {p.categoryName}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t-2 border-orange p-4">
        {(() => {
          // Altta her zaman İngilizce ad; üstteki ad zaten İngilizceyse (çeviri onaysız) Türkçe ad gösterilir
          const [text, lang] = p.nameEn !== p.name ? [p.nameEn, "en"] : p.nameTr !== p.name ? [p.nameTr, "tr"] : ["", ""];
          return text ? (
            <p lang={lang} dir="ltr" className="text-center text-[0.8rem] font-semibold leading-snug text-steel">
              {text}
            </p>
          ) : null;
        })()}
        <ul className="mt-auto flex flex-wrap gap-1.5" aria-label="Hacim">
          {p.sizes.map((s) => (
            <li key={s} className="rounded border border-line bg-paper px-1.5 py-0.5 text-[0.7rem] font-semibold text-steel" dir="ltr">
              {s}
            </li>
          ))}
        </ul>
        <span className="text-sm font-semibold text-orange-text group-hover:underline" aria-hidden>
          {cta} →
        </span>
      </div>
    </article>
  );
}
