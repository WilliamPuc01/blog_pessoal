import type { Metadata } from "next";
import { Suspense } from "react";
import { confirmAction } from "@/app/actions/newsletter";
import TokenActionForm from "@/components/newsletter/TokenActionForm";
import { TextSkeleton } from "@/components/Skeletons";

export const metadata: Metadata = { title: "Confirmar inscrição", robots: { index: false } };

async function Form({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return <p className="text-danger">Link inválido. Use o botão do e-mail de confirmação.</p>;
  }
  return <TokenActionForm token={token} action={confirmAction} label="Confirmar inscrição" pendingLabel="Confirmando…" />;
}

export default function ConfirmPage(props: { searchParams: Promise<{ token?: string | string[] }> }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-2xl font-bold">Confirmar inscrição</h1>
      <p className="mt-2 mb-6 text-muted">Clique abaixo para começar a receber os novos posts por e-mail.</p>
      <Suspense fallback={<TextSkeleton />}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
