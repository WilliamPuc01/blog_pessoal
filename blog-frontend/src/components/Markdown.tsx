import MarkdownRenderer from "@/components/markdown/MarkdownRenderer";
import { getHighlighter } from "@/lib/highlighter";

/** Markdown renderizado no servidor, já com o realce de código. */
export default async function Markdown({ children }: { children: string }) {
  const highlighter = await getHighlighter().catch(() => null);
  return <MarkdownRenderer content={children} highlighter={highlighter} />;
}
