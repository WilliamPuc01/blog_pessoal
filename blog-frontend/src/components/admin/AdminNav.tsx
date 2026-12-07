"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Posts", match: (p: string) => p === "/admin" || p.startsWith("/admin/posts") },
  { href: "/admin/categorias", label: "Categorias", match: (p: string) => p.startsWith("/admin/categorias") },
  { href: "/admin/sobre", label: "Página Sobre", match: (p: string) => p.startsWith("/admin/sobre") },
];

/** Aba ativa pela URL (precisa de <Suspense>: a URL só existe em tempo de requisição). */
export default function AdminNav() {
  return <AdminNavView pathname={usePathname()} />;
}

/** Sem hook: usado também como fallback do Suspense (sem aba ativa). */
export function AdminNavView({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto rounded-lg border border-border bg-surface p-1 text-sm">
      {tabs.map((t) => {
        const on = t.match(pathname);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 ${on ? "bg-accent-soft font-medium text-accent-text" : "text-muted hover:text-foreground"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
