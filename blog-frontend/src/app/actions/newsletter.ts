"use server";

import { ApiError, confirmNewsletter, subscribeNewsletter, unsubscribeNewsletter } from "@/lib/api";

export interface NewsletterState {
  status?: "success" | "error";
  message?: string;
  email?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeAction(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return { status: "error", message: "Informe um e-mail válido.", email };
  }

  try {
    await subscribeNewsletter(email);
  } catch (e) {
    let message = "Não foi possível concluir a inscrição. Tente novamente mais tarde.";
    if (e instanceof ApiError) {
      if (e.status === 400) message = e.fieldErrors.email ?? "Informe um e-mail válido.";
      else if (e.status === 429) message = e.message;
    }
    return { status: "error", message, email };
  }
  return { status: "success", message: "Quase lá! Enviamos um e-mail para você confirmar a inscrição." };
}

export interface TokenState {
  status?: "success" | "error";
  message?: string;
}

async function runTokenAction(fn: (token: string) => Promise<void>, formData: FormData, ok: string): Promise<TokenState> {
  const token = String(formData.get("token") ?? "");
  try {
    await fn(token);
  } catch (e) {
    const message =
      e instanceof ApiError && (e.status === 404 || e.status === 400)
        ? "Este link é inválido ou já foi usado."
        : "Não foi possível concluir agora. Tente novamente mais tarde.";
    return { status: "error", message };
  }
  return { status: "success", message: ok };
}

export async function confirmAction(_prev: TokenState, formData: FormData): Promise<TokenState> {
  return runTokenAction(confirmNewsletter, formData, "Inscrição confirmada! Você vai receber os próximos posts por e-mail.");
}

export async function unsubscribeAction(_prev: TokenState, formData: FormData): Promise<TokenState> {
  return runTokenAction(unsubscribeNewsletter, formData, "Inscrição cancelada. Você não vai mais receber e-mails do blog.");
}
