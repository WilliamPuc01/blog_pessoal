"use client";

import { useState, useTransition } from "react";
import { loadMorePosts } from "@/app/actions/posts";
import PostCard from "@/components/PostCard";
import { monthOf } from "@/lib/format";
import type { Page, PostSummary } from "@/lib/types";
import PostListItem from "./PostListItem";

interface Props {
  initial: Page<PostSummary>;
  category?: string;
}

function groupByMonth(posts: PostSummary[]) {
  const groups: { key: string; label: string; posts: PostSummary[] }[] = [];
  for (const p of posts) {
    const { key, label } = monthOf(p.publishedAt);
    const last = groups[groups.length - 1];
    if (last?.key === key) last.posts.push(p);
    else groups.push({ key, label, posts: [p] });
  }
  return groups;
}

/** Artigos recentes nos modos Lista (agrupada por mês) e Grade, com "Carregar mais". */
export default function RecentArticles({ initial, category }: Props) {
  const [posts, setPosts] = useState(initial.content);
  const [page, setPage] = useState(initial.page);
  const [totalPages, setTotalPages] = useState(initial.totalPages);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const loadMore = () =>
    startTransition(async () => {
      setError(null);
      const res = await loadMorePosts(page + 1, category);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      // evita duplicados caso um post novo tenha deslocado a paginação
      setPosts((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...res.data.content.filter((p) => !seen.has(p.id))];
      });
      setPage(res.data.page);
      setTotalPages(res.data.totalPages);
    });

  const hasMore = page + 1 < totalPages;

  return (
    <>
      {/* Lista (padrão) */}
      <div className="space-y-8 posts-grid:hidden">
        {groupByMonth(posts).map((g) => (
          <section key={g.key} aria-label={g.label}>
            <div className="flex items-center gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-text">{g.label}</h3>
              <div aria-hidden className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted">
                {g.posts.length} {g.posts.length === 1 ? "artigo" : "artigos"}
              </span>
            </div>
            {/* Claro: container branco com borda; escuro: sem container (visual anterior) */}
            <ul className="mt-3 divide-y divide-divider rounded-xl border border-list-border bg-list-surface px-5 card-shadow dark:mt-0 dark:px-0">
              {g.posts.map((p) => (
                <PostListItem key={p.id} post={p} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Grade */}
      <div className="hidden gap-4 sm:grid-cols-2 posts-grid:grid">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>

      {(hasMore || error) && (
        <div className="mt-8 flex flex-col items-center gap-2">
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          {hasMore && (
            <button
              type="button"
              onClick={loadMore}
              disabled={pending}
              className="rounded-lg border border-border bg-surface px-5 py-2 text-sm font-medium hover:border-accent hover:text-accent-text disabled:opacity-50"
            >
              {pending ? "Carregando..." : error ? "Tentar novamente" : "Carregar mais"}
            </button>
          )}
        </div>
      )}
    </>
  );
}
