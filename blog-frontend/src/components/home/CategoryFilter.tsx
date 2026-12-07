import Link from "next/link";
import { getCategories } from "@/lib/api";

const base = "block whitespace-nowrap rounded-full border px-3 py-1 text-sm transition-colors";
const activeCls = "border-accent bg-accent text-on-accent";
const idleCls = "border-border bg-surface text-muted hover:border-accent hover:text-accent-text";

function href(slug?: string) {
  return slug ? `/?category=${encodeURIComponent(slug)}#recentes` : "/#recentes";
}

/** Barra de filtros: categorias vêm da API; o filtro é aplicado no backend via ?category=. */
export default async function CategoryFilter({ active }: { active?: string }) {
  let categories;
  try {
    categories = await getCategories();
  } catch {
    return null; // a lista de posts abaixo já mostra o erro
  }
  if (!categories.length) return null;

  return (
    <nav aria-label="Filtrar por categoria" className="-mx-4 mb-6 overflow-x-auto overflow-y-hidden px-4 py-1">
      <ul className="flex gap-2">
        <li>
          <Link href={href()} scroll={false} className={`${base} ${!active ? activeCls : idleCls}`} aria-current={!active ? "page" : undefined}>
            Todos
          </Link>
        </li>
        {categories.map((c) => {
          const isActive = c.slug === active;
          return (
            <li key={c.slug}>
              <Link
                href={href(c.slug)}
                scroll={false}
                className={`${base} ${isActive ? activeCls : idleCls}`}
                aria-current={isActive ? "page" : undefined}
              >
                {c.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function CategoryFilterSkeleton() {
  return (
    <div className="mb-6 flex gap-2">
      {[56, 72, 64, 88].map((w, i) => (
        <div key={i} className="h-8 animate-pulse rounded-full bg-border" style={{ width: w }} />
      ))}
    </div>
  );
}
