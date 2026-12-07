"use server";

import { redirect } from "next/navigation";
import { ApiError, login } from "@/lib/api";
import { createSession, deleteSession } from "@/lib/session";

export interface LoginState {
  message?: string;
  email?: string;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { message: "Informe e-mail e senha.", email };

  try {
    const { token, expiresAt } = await login(email, password);
    await createSession(token, expiresAt);
  } catch (e) {
    const message =
      e instanceof ApiError && (e.status === 401 || e.status === 429 || e.status === 503)
        ? e.message
        : "Não foi possível entrar. Tente novamente.";
    return { message, email };
  }
  redirect("/admin");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
