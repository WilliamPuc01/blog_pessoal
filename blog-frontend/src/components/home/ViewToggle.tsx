"use client";

import { LuLayoutGrid, LuList } from "react-icons/lu";

type View = "list" | "grid";

/**
 * Alterna Lista | Grade dos artigos recentes. O estado vive no atributo
 * data-posts-view do <html> (aplicado antes da pintura pelo script do layout),
 * e o CSS mostra a visão certa — sem flash e sem divergência na hidratação.
 */
export default function ViewToggle() {
  function select(view: View) {
    document.documentElement.dataset.postsView = view;
    try {
      localStorage.setItem("postsView", view);
    } catch {
      // sem localStorage: só não persiste
    }
  }

  const base = "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium";
  const on = "bg-accent-soft text-accent-text";
  const off = "text-muted hover:text-accent-text";

  return (
    <div role="group" aria-label="Modo de exibição" className="flex rounded-lg border border-border bg-surface p-0.5">
      <button
        type="button"
        onClick={() => select("list")}
        className={`${base} ${on} posts-grid:bg-transparent posts-grid:text-muted posts-grid:hover:text-accent-text`}
      >
        <LuList aria-hidden className="h-3.5 w-3.5" />
        Lista
      </button>
      <button type="button" onClick={() => select("grid")} className={`${base} ${off} posts-grid:bg-accent-soft posts-grid:text-accent-text`}>
        <LuLayoutGrid aria-hidden className="h-3.5 w-3.5" />
        Grade
      </button>
    </div>
  );
}
