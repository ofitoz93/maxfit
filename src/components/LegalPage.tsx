import { href, type Locale, type RouteKey } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getSettings } from "@/lib/data";
import { PageHero } from "./PageHero";

type Doc = { title: string; updated: string; sections: { h: string; p: string[] }[] };

export async function LegalPage({ locale, doc, routeKey }: { locale: Locale; doc: { tr: Doc; en: Doc }; routeKey: RouteKey }) {
  const m = getMessages(locale);
  const s = await getSettings();
  const d = locale === "tr" ? doc.tr : doc.en;
  const fill = (t: string) =>
    t
      .replace(/\{unvan\}/g, s.unvan || "MAX-FİT")
      .replace(/\{adres\}/g, s.adres)
      .replace(/\{telefon\}/g, s.telefon)
      .replace(/\{eposta\}/g, s.eposta || "—");
  return (
    <>
      <PageHero title={d.title} crumbs={[{ label: m.nav.home, to: href(locale, "home") }, { label: d.title, to: href(locale, routeKey) }]} />
      <article className="prose-mf mx-auto max-w-3xl px-4 py-12 lg:px-6" lang={locale === "tr" ? "tr" : "en"}>
        <p className="text-sm text-mist">{d.updated}</p>
        {d.sections.map((sec) => (
          <section key={sec.h}>
            <h2>{sec.h}</h2>
            {sec.p.map((p, i) => (
              <p key={i}>{fill(p)}</p>
            ))}
          </section>
        ))}
      </article>
    </>
  );
}
