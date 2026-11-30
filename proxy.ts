import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = new Set(["/login", "/signup"]);

export function proxy(req: NextRequest) {
  const signedIn = req.cookies.has("session");
  const { pathname, search } = req.nextUrl;
  if (pathname === "/") return signedIn ? NextResponse.rewrite(new URL("/home", req.url)) : NextResponse.next();
  if (signedIn || PUBLIC.has(pathname)) return NextResponse.next();
  const login = new URL("/login", req.url);
  login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/((?!_next/|media/|api/|favicon\\.ico|icon\\.svg|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)"],
};
