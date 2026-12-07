export default function ApiErrorMessage({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "Erro inesperado ao falar com a API.";
  return (
    <div className="rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger">
      {message}
    </div>
  );
}
