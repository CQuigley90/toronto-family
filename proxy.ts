import { NextResponse, type NextRequest } from "next/server";
import { FAMILY_COOKIE, familyToken, codeRequired } from "@/lib/familyCode";

/* Everything needs the family code except the welcome page and what link previews and home-screen icons fetch. */
export async function proxy(request: NextRequest) {
  if (!codeRequired()) return NextResponse.next();
  if (request.cookies.get(FAMILY_COOKIE)?.value === (await familyToken())) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Enter the family code first." }, { status: 401 });
  const url = request.nextUrl.clone();
  url.pathname = "/welcome";
  url.search = pathname === "/" && !search ? "" : `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!welcome|_next/static|_next/image|favicon.ico|icon|apple-icon|opengraph-image|twitter-image|manifest.webmanifest|robots.txt|sw.js|.*\\.(?:png|jpg|svg|ico|webmanifest|woff2?)$).*)"],
};
