import type { Metadata } from "next";
import { Suspense } from "react";
import { unsubscribeAction } from "@/app/actions/newsletter";
import TokenActionForm from "@/components/newsletter/TokenActionForm";
import { TextSkeleton } from "@/components/Skeletons";

export const metadata: Metadata = { title: "Cancelar inscrição", robots: { index: false } };

async function Form({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return <p className="text-danger">Link inválido. Use o link do rodapé do e-mail.</p>;
  }
  return <TokenActionForm token={token} action={unsubscribeAction} label="Cancelar inscrição" pendingLabel="Cancelando…" />;
}

export default function UnsubscribePage(props: { searchParams: Promise<{ token?: string | string[] }> }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-2xl font-bold">Cancelar inscrição</h1>
      <p className="mt-2 mb-6 text-muted">Você deixará de receber os novos posts do blog por e-mail.</p>
      <Suspense fallback={<TextSkeleton />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
