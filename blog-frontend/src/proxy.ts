import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "blog_session";

function expired(token: string): boolean {
  try {
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(b64));
    return typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/**
 * Checagem otimista: sem sessão válida, /admin redireciona para /login.
 * A proteção real está no backend (JWT) e nas Server Actions (requireToken).
 */
export function proxy(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const loggedIn = !!token && !expired(token);
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin") && !loggedIn) {
    const res = NextResponse.redirect(new URL("/login", req.nextUrl));
    if (token) res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  // O backend recusou o token: descarta o cookie e mostra o login (sem voltar para /admin)
  if (pathname === "/login" && req.nextUrl.searchParams.has("sessao")) {
    const res = NextResponse.next();
    if (token) res.cookies.delete(SESSION_COOKIE);
    return res;
  }
  if (pathname === "/login" && loggedIn) {
    return NextResponse.redirect(new URL("/admin", req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
