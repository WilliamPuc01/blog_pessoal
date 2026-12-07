"use client";

import { useActionState } from "react";
import { subscribeAction, type NewsletterState } from "@/app/actions/newsletter";

export default function NewsletterForm() {
  const [state, formAction, pending] = useActionState<NewsletterState, FormData>(subscribeAction, {});

  if (state.status === "success") {
    return (
      <p role="status" className="rounded-lg bg-accent-soft p-3 text-sm font-medium text-accent-text">
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">E-mail</label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="seu@email.com"
          defaultValue={state.email}
          aria-invalid={state.status === "error" || undefined}
          aria-describedby={state.status === "error" ? "newsletter-error" : undefined}
          className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Enviando..." : "Inscrever"}
        </button>
      </div>
      {state.status === "error" && (
        <p id="newsletter-error" role="alert" className="text-xs text-danger">
          {state.message}
        </p>
      )}
    </form>
  );
}
