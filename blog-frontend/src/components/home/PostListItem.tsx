import Link from "next/link";
import TagList from "@/components/TagList";
import { formatDayMonth } from "@/lib/format";
import type { PostSummary } from "@/lib/types";

/** Linha do modo Lista: data | título + resumo (2 linhas) + tags. */
export default function PostListItem({ post }: { post: PostSummary }) {
  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-4 py-4 sm:grid-cols-[4.5rem_1fr]">
      <time dateTime={post.publishedAt ?? undefined} className="pt-0.5 text-sm tabular-nums text-muted">
        {formatDayMonth(post.publishedAt)}
      </time>
      <div className="min-w-0">
        <h3 className="font-semibold leading-snug">
          <Link href={`/posts/${post.slug}`} className="hover:text-accent-text">
            {post.title}
          </Link>
        </h3>
        {post.summary && <p className="mt-1 line-clamp-2 text-sm text-muted">{post.summary}</p>}
        <TagList tags={post.tags} className="mt-2" />
      </div>
    </li>
  );
}
