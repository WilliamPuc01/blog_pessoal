"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import type { Category } from "@/lib/types";

/** Menu "Categorias" da navbar. Fecha ao escolher, ao clicar fora ou com Esc. */
export default function CategoriesMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = pathname === "/posts" ? searchParams.get("category") : null;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <li ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1 text-muted hover:text-accent-text aria-expanded:text-accent-text"
      >
        Categorias
        <LuChevronDown aria-hidden className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          id={menuId}
          className="absolute right-0 top-full z-50 mt-3 max-h-[70vh] w-56 overflow-y-auto rounded-xl border border-border bg-card p-1.5 card-shadow"
        >
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/posts?category=${c.slug}`}
                onClick={() => setOpen(false)}
                aria-current={active === c.slug ? "page" : undefined}
                className="block rounded-lg px-3 py-2 text-muted hover:bg-accent-soft hover:text-accent-text aria-[current=page]:text-accent-text aria-[current=page]:font-medium"
              >
                {c.name}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-border pt-1">
            <Link
              href="/posts"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-muted hover:bg-accent-soft hover:text-accent-text"
            >
              Ver todos os posts
            </Link>
          </li>
        </ul>
      )}
    </li>
  );
}
