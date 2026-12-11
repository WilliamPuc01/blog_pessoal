import Link from "next/link";
import { Suspense } from "react";
import { getCategories } from "@/lib/api";
import CategoriesMenu from "./CategoriesMenu";
import ThemeToggle from "./ThemeToggle";

const linkClass = "text-muted hover:text-accent-text";

/** Buscadas a cada requisição: categoria nova (com post publicado) aparece sem mexer no código. */
async function NavCategories() {
  let categories;
  try {
    categories = await getCategories();
  } catch {
    return null; // API fora do ar: a navbar continua funcionando sem o menu
  }
  if (!categories.length) return null;
  return <CategoriesMenu categories={categories} />;
}

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-header backdrop-blur-sm">
      <nav className="mx-auto flex max-w-4xl items-center justify-between gap-6 px-4 py-3">
        <Link href="/" className="shrink-0 font-semibold tracking-tight">
          Nakao<span className="text-accent-text">.dev</span>
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <ul className="flex items-center gap-4 text-sm sm:gap-5">
            <li>
              <Link href="/" className={linkClass}>Início</Link>
            </li>
            <li>
              <Link href="/posts" className={linkClass}>Posts</Link>
            </li>
            <Suspense fallback={null}>
              <NavCategories />
            </Suspense>
            <li>
              <Link href="/about" className={linkClass}>Sobre</Link>
            </li>
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
