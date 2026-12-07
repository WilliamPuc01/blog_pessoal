import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import Markdown from "@/components/Markdown";
import TagList from "@/components/TagList";
import { TextSkeleton } from "@/components/Skeletons";
import PostNav from "@/components/post/PostNav";
import SummaryBox from "@/components/post/SummaryBox";
import TableOfContents from "@/components/post/TableOfContents";
import { getAdjacentPosts, getPostBySlug } from "@/lib/api";
import { formatLongDate } from "@/lib/format";
import { extractHeadings, readingTime } from "@/lib/markdown";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug).catch(() => null);
  if (!post) return { title: "Post não encontrado" };
  return {
    title: post.title,
    description: post.summary ?? undefined,
    openGraph: {
      title: post.title,
      description: post.summary ?? undefined,
      type: "article",
      publishedTime: post.publishedAt ?? undefined,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

async function PostContent({ params }: { params: Params }) {
  const { slug } = await params;
  const [post, adjacent] = await Promise.all([
    getPostBySlug(slug),
    getAdjacentPosts(slug).catch(() => ({ previous: null, next: null })),
  ]);
  if (!post) notFound();

  const headings = extractHeadings(post.content);
  const hasToc = headings.length > 0;

  const meta = [
    post.category && (
      <Link key="c" href={`/posts?category=${post.category.slug}`} className="font-medium text-accent-text hover:underline">
        {post.category.name}
      </Link>
    ),
    post.publishedAt && (
      <time key="d" dateTime={post.publishedAt}>
        {formatLongDate(post.publishedAt)}
      </time>
    ),
    post.author && <span key="a">{post.author.name}</span>,
    <span key="r">{readingTime(post.content)} min de leitura</span>,
  ].filter(Boolean);

  return (
    // Com sumário: coluna de leitura + sidebar a partir de 1280px. Sem: só a coluna, centralizada.
    <div className={hasToc ? "xl:grid xl:grid-cols-[minmax(0,720px)_260px] xl:justify-center xl:gap-16" : ""}>
      <article className="mx-auto w-full max-w-[720px] xl:mx-0 xl:max-w-none">
        <header>
          <Link href="/posts" className="text-sm text-muted hover:text-foreground">
            ← Voltar para os posts
          </Link>
          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl xl:text-[3.5rem]">
            {post.title}
          </h1>
          <TagList tags={post.tags} className="mt-5" />
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            {meta.map((m, i) => (
              <Fragment key={i}>
                {i > 0 && <span aria-hidden>·</span>}
                {m}
              </Fragment>
            ))}
          </p>
        </header>

        {post.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element -- uploads (/uploads) ou URLs externas
          <img src={post.coverImage} alt="" className="mt-8 w-full rounded-2xl border border-border card-shadow" />
        )}

        {post.summary && (
          <div className="mt-8">
            <SummaryBox summary={post.summary} />
          </div>
        )}

        {hasToc && (
          <div className="mt-6 xl:hidden">
            <TableOfContents headings={headings} variant="collapsible" />
          </div>
        )}

        <div className="mt-10">
          <Markdown>{post.content}</Markdown>
        </div>

        <footer className="mt-14 space-y-8 border-t border-border pt-8">
          <TagList tags={post.tags} />
          <PostNav {...adjacent} />
        </footer>
      </article>

      {hasToc && (
        <aside className="hidden xl:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pb-4">
            <TableOfContents headings={headings} variant="sidebar" />
          </div>
        </aside>
      )}
    </div>
  );
}

export default function PostPage({ params }: { params: Params }) {
  return (
    <div data-wide>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[720px]">
            <TextSkeleton />
          </div>
        }
      >
        <PostContent params={params} />
      </Suspense>
    </div>
  );
}
