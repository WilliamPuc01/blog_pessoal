"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { TokenState } from "@/app/actions/newsletter";

interface Props {
  token: string;
  action: (prev: TokenState, formData: FormData) => Promise<TokenState>;
  label: string;
  pendingLabel: string;
}

/**
 * A ação só acontece com um clique (POST): abrir o link não basta.
 * Assim, antivírus e leitores de e-mail que "visitam" links não confirmam nem cancelam sozinhos.
 */
export default function TokenActionForm({ token, action, label, pendingLabel }: Props) {
  const [state, formAction, pending] = useActionState<TokenState, FormData>(action, {});

  if (state.status) {
    return (
      <div className="space-y-6">
        <p
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "rounded-lg border border-border p-3 text-sm text-danger"
              : "rounded-lg bg-accent-soft p-3 text-sm font-medium text-accent-text"
          }
        >
          {state.message}
        </p>
        <Link href="/" className="inline-block text-accent-text hover:underline">
          Voltar ao início
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="token" value={token} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover disabled:opacity-50"
      >
        {pending ? pendingLabel : label}
      </button>
    </form>
  );
}
