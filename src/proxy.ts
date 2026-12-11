import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, ROUTES, internalSegment, isLocale, type Locale, type RouteKey } from "@/i18n/config";

/**
 * Dil yönlendirmesi:
 *  - "/" ve dil kodu olmayan adresler -> tarayıcı diline göre /tr, /en, /ar, /ru
 *  - Türkçe adresler (/tr/urunler) -> dahili klasörlere (/tr/products) yeniden yazılır
 *  - Dahili İngilizce adresle Türkçe sayfaya gelinirse (/tr/products) -> /tr/urunler'e kalıcı yönlendirme
 */
function preferredLocale(req: NextRequest): Locale {
  const cookie = req.cookies.get("mf_locale")?.value;
  if (isLocale(cookie)) return cookie;
  const accept = req.headers.get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return DEFAULT_LOCALE;
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0];

  if (!isLocale(first)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${preferredLocale(req)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url, 307);
  }

  const locale = first;
  const seg = parts[1];
  if (!seg) return NextResponse.next();

  // Dahili adla gelindi ama bu dilde farklı bir adres var -> kanonik adrese yönlendir
  const keyByInternal = (Object.keys(ROUTES) as RouteKey[]).find((k) => ROUTES[k].internal === seg);
  if (keyByInternal && ROUTES[keyByInternal][locale] !== seg) {
    const url = req.nextUrl.clone();
    parts[1] = ROUTES[keyByInternal][locale];
    url.pathname = "/" + parts.join("/");
    return NextResponse.redirect(url, 308);
  }

  const internal = internalSegment(locale, seg);
  if (internal && internal !== seg) {
    const url = req.nextUrl.clone();
    parts[1] = internal;
    url.pathname = "/" + parts.join("/");
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  // Statik dosyalar, API, yönetim paneli ve meta dosyaları hariç tüm adresler
  matcher: [
    "/((?!_next|api|yonetim|images|uploads|katalog|favicon\\.ico|icon|apple-icon|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};

