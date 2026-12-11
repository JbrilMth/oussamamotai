import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  localeToSlug,
  parseLocaleCookie,
} from "./lib/i18n/config";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const cookieLocale = parseLocaleCookie(
      request.cookies.get(LOCALE_COOKIE_NAME)?.value
    );
    const targetLocale = cookieLocale ?? DEFAULT_LOCALE;
    const targetSlug = localeToSlug(targetLocale);

    const destination = request.nextUrl.clone();
    destination.pathname = `/${targetSlug}`;
    return NextResponse.redirect(destination);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
