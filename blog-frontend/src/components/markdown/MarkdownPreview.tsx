"use client";

import { useEffect, useState } from "react";
import type { HighlighterCore } from "shiki/core";
import MarkdownRenderer from "./MarkdownRenderer";

/** Pré-visualização do admin: o mesmo renderizador da página pública; o Shiki carrega sob demanda. */
export default function MarkdownPreview({ content }: { content: string }) {
  const [highlighter, setHighlighter] = useState<HighlighterCore | null>(null);

  useEffect(() => {
    let alive = true;
    import("@/lib/highlighter")
      .then((m) => m.getHighlighter())
      .then((h) => alive && setHighlighter(h))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!content.trim()) return <p className="text-sm text-muted">Nada para mostrar ainda.</p>;
  return <MarkdownRenderer content={content} highlighter={highlighter} />;
}
