import Link from "next/link";
import type { AdjacentPosts } from "@/lib/types";

/** "← Post anterior | Próximo post →" (pela data de publicação). */
export default function PostNav({ previous, next }: AdjacentPosts) {
  if (!previous && !next) return null;
  const card = "group flex flex-col gap-1 rounded-xl border border-border bg-card p-4 card-shadow card-hover";
  return (
    <nav aria-label="Navegação entre posts" className="grid gap-4 sm:grid-cols-2">
      {previous ? (
        <Link href={`/posts/${previous.slug}`} className={card} rel="prev">
          <span className="text-xs text-muted">← Post anterior</span>
          <span className="font-semibold leading-snug group-hover:text-accent-text">{previous.title}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next && (
        <Link href={`/posts/${next.slug}`} className={`${card} sm:items-end sm:text-right`} rel="next">
          <span className="text-xs text-muted">Próximo post →</span>
          <span className="font-semibold leading-snug group-hover:text-accent-text">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
