"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

interface Props {
  total: number;
  /** Um <li> por destaque (renderizados no servidor) */
  children: ReactNode;
}

/**
 * Carrossel com scroll-snap: 1 card no mobile, 2 no tablet, 3 no desktop.
 * O contador e os botões leem a posição do scroll, então swipe e botões ficam em sincronia.
 */
export default function FeaturedCarousel({ total, children }: Props) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [view, setView] = useState({ first: 0, perView: 3 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      const card = track.firstElementChild as HTMLElement | null;
      if (!card) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = card.offsetWidth + gap;
      const perView = Math.max(1, Math.round((track.clientWidth + gap) / step));
      const first = Math.min(Math.round(track.scrollLeft / step), Math.max(total - perView, 0));
      setView((v) => (v.first === first && v.perView === perView ? v : { first, perView }));
    };

    const ro = new ResizeObserver(measure); // dispara também na primeira observação
    ro.observe(track);
    track.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, [total]);

  const scrollPage = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: dir * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
  };

  const last = Math.min(view.first + view.perView, total);
  const btn =
    "rounded-lg border border-border bg-surface p-1.5 text-muted hover:border-accent hover:text-accent-text disabled:pointer-events-none disabled:opacity-40";

  return (
    <section aria-labelledby="destaques-titulo" aria-roledescription="carrossel">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="destaques-titulo" className="text-xl font-semibold">
          Destaques
        </h2>
        <div className="flex items-center gap-3">
          <span className="text-sm tabular-nums text-muted" aria-live="polite">
            {last > view.first + 1 ? `${view.first + 1}–${last}` : view.first + 1} de {total}
          </span>
          <div className="flex gap-1">
            <button type="button" onClick={() => scrollPage(-1)} disabled={view.first === 0} aria-label="Destaques anteriores" className={btn}>
              <LuChevronLeft aria-hidden className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => scrollPage(1)} disabled={last >= total} aria-label="Próximos destaques" className={btn}>
              <LuChevronRight aria-hidden className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="scrollbar-none -mx-4 -my-2 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 py-3 md:-mx-2 md:scroll-px-2 md:px-2"
      >
        {children}
      </ul>
    </section>
  );
}
