"use client";

import { LuMoon, LuSun } from "react-icons/lu";

type Theme = "light" | "dark";

/** Alterna claro/escuro. O tema inicial é aplicado pelo script inline do layout. */
export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // localStorage indisponível (ex.: modo privado restrito): só não persiste
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Alternar tema claro/escuro"
      title="Alternar tema"
      className="rounded-lg p-2 text-muted hover:bg-accent-soft hover:text-accent-text"
    >
      {/* Os dois ícones vão no HTML; o CSS mostra o certo, sem divergência na hidratação */}
      <LuMoon aria-hidden className="h-4 w-4 dark:hidden" />
      <LuSun aria-hidden className="hidden h-4 w-4 dark:block" />
    </button>
  );
}
