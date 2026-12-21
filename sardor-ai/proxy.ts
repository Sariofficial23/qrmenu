import { NextResponse, type NextRequest } from "next/server";

/**
 * "/" serves Uzbek (rewritten to /uz so the URL stays clean). If the visitor picked another
 * language earlier (cookie "lang"), they are sent to /ru or /en. "/uz" redirects to "/".
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/uz") return NextResponse.redirect(new URL(`/${search}`, req.url), 308);
  const pref = req.cookies.get("lang")?.value;
  const hasUtmOrQuery = search.length > 0;
  if ((pref === "ru" || pref === "en") && !req.nextUrl.searchParams.has("lang")) {
    return NextResponse.redirect(new URL(`/${pref}${hasUtmOrQuery ? search : ""}`, req.url), 307);
  }
  return NextResponse.rewrite(new URL(`/uz${search}`, req.url));
}

export const config = { matcher: ["/", "/uz"] };
