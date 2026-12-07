import { LuSparkles } from "react-icons/lu";

/** Caixa "Resumo" (TL;DR) no topo do post. */
export default function SummaryBox({ summary }: { summary: string }) {
  return (
    <aside aria-label="Resumo" className="flex gap-4 rounded-xl border border-border bg-card p-5 card-shadow">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text">
        <LuSparkles aria-hidden className="h-[18px] w-[18px]" />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent-text">Resumo</p>
        <p className="mt-1 leading-relaxed">{summary}</p>
      </div>
    </aside>
  );
}
