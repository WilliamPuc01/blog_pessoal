"use client";

import { useEffect, useRef, useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import type { Heading } from "@/lib/markdown";

interface Props {
  headings: Heading[];
  /** "sidebar": coluna fixa (≥1280px); "collapsible": bloco recolhível (telas menores) */
  variant: "sidebar" | "collapsible";
}

const HEADER_OFFSET = 88; // altura do header fixo + folga

function smooth(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

/** Sumário "Nesta página": destaca a seção visível (IntersectionObserver) e rola suavemente. */
export default function TableOfContents({ headings, variant }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    const visible = new Set<string>();
    const pick = () => {
      // 1ª seção visível; se nenhuma, a última que já passou do topo
      const first = els.find((el) => visible.has(el.id));
      if (first) return setActive(first.id);
      const above = els.filter((el) => el.getBoundingClientRect().top < HEADER_OFFSET + 1);
      setActive(above.length ? above[above.length - 1].id : null);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        pick();
      },
      { rootMargin: `-${HEADER_OFFSET}px 0px -60% 0px` },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  const go = (e: React.MouseEvent, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: smooth(), block: "start" });
    history.replaceState(null, "", `#${id}`);
    setActive(id);
    if (detailsRef.current) detailsRef.current.open = false;
  };

  const list = (
    <ul className="border-l border-border text-sm">
      {headings.map((h) => {
        const on = active === h.id;
        return (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={(e) => go(e, h.id)}
              aria-current={on ? "location" : undefined}
              className={`-ml-px block border-l-2 py-1.5 leading-snug transition-colors ${
                h.depth === 3 ? "pl-7" : "pl-4"
              } ${
                on
                  ? "border-accent font-medium text-foreground"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  const toTop = (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: smooth() })}
      className="mt-4 text-sm text-muted hover:text-accent-text"
    >
      Voltar ao topo ↑
    </button>
  );

  if (variant === "collapsible") {
    return (
      <details ref={detailsRef} className="group rounded-xl border border-border bg-card px-4 card-shadow">
        <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
          Nesta página
          <LuChevronDown aria-hidden className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
        </summary>
        <nav aria-label="Nesta página" className="pb-4">
          {list}
          {toTop}
        </nav>
      </details>
    );
  }

  return (
    <nav aria-label="Nesta página">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Nesta página</p>
      {list}
      {toTop}
    </nav>
  );
}
