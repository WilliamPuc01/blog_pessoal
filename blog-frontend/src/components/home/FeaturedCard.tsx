import Link from "next/link";
import { LuFileText } from "react-icons/lu";
import TagList from "@/components/TagList";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/types";

/** Card do carrossel de destaques: capa (ou gradiente), categoria, data, título, resumo e tags. */
export default function FeaturedCard({ post }: { post: PostSummary }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card card-shadow card-hover">
      <Link href={`/posts/${post.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-video overflow-hidden">
        {post.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element -- URLs externas arbitrárias
          <img
            src={post.coverImage}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cover-from via-cover-via to-cover-to">
            {post.category ? (
              <span className="text-5xl font-bold text-cover-fg">{post.category.name.charAt(0).toUpperCase()}</span>
            ) : (
              <LuFileText className="h-12 w-12 text-cover-fg" />
            )}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
          {post.category && (
            <Link
              href={`/?category=${encodeURIComponent(post.category.slug)}#recentes`}
              className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent-text"
            >
              {post.category.name}
            </Link>
          )}
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
        </div>
        <h3 className="text-lg font-semibold leading-snug">
          <Link href={`/posts/${post.slug}`} className="hover:text-accent-text">
            {post.title}
          </Link>
        </h3>
        {post.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{post.summary}</p>}
        <TagList tags={post.tags} className="mt-auto pt-4" />
      </div>
    </article>
  );
}
