import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

/**
 * Sessão do admin: o JWT emitido pelo Spring fica num cookie httpOnly.
 * - httpOnly: JavaScript do navegador não consegue ler (protege contra roubo via XSS)
 * - secure (produção): só trafega em HTTPS
 * - sameSite=lax: não é enviado em POSTs vindos de outros sites (CSRF)
 * Quem valida a assinatura do token é o backend em toda requisição admin.
 */
export const SESSION_COOKIE = "blog_session";

export async function createSession(token: string, expiresAt: string) {
  const expires = new Date(expiresAt);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Lê o "exp" do JWT sem validar a assinatura (só para checagens otimistas). */
export function tokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/** Retorna o token da sessão ou manda para o login. */
export async function requireToken(): Promise<string> {
  // Renderiza no momento da requisição: tokenExpired lê o relógio (Date.now), proibido no prerender
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || tokenExpired(token)) redirect("/login");
  return token;
}
