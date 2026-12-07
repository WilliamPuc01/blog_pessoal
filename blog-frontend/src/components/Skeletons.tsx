export function PostListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-xl border border-border bg-card" />
      ))}
    </div>
  );
}

export function TextSkeleton() {
  return (
    <div className="space-y-3">
      <div className="h-8 w-2/3 animate-pulse rounded bg-border" />
      <div className="h-4 w-1/3 animate-pulse rounded bg-border" />
      <div className="mt-8 h-64 animate-pulse rounded bg-border" />
    </div>
  );
}

export function FeaturedSkeleton() {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="h-6 w-28 animate-pulse rounded bg-border" />
        <div className="h-7 w-32 animate-pulse rounded bg-border" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`overflow-hidden rounded-xl border border-border bg-card ${i === 1 ? "hidden md:block" : ""} ${i === 2 ? "hidden lg:block" : ""}`}
          >
            <div className="aspect-video animate-pulse bg-border" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-24 animate-pulse rounded-full bg-border" />
              <div className="h-5 w-4/5 animate-pulse rounded bg-border" />
              <div className="h-4 w-full animate-pulse rounded bg-border" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton dos artigos recentes: segue o modo Lista/Grade escolhido (via CSS). */
export function RecentSkeleton() {
  return (
    <>
      <div className="posts-grid:hidden">
        <div className="flex items-center gap-3">
          <div className="h-3 w-28 animate-pulse rounded bg-border" />
          <div className="h-px flex-1 bg-border" />
        </div>
        <div className="mt-3 divide-y divide-divider rounded-xl border border-list-border bg-list-surface px-5 card-shadow dark:mt-0 dark:px-0">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="grid grid-cols-[3.5rem_1fr] gap-4 py-4 sm:grid-cols-[4.5rem_1fr]">
              <div className="h-4 w-12 animate-pulse rounded bg-border" />
              <div className="space-y-2">
                <div className="h-5 w-3/4 animate-pulse rounded bg-border" />
                <div className="h-4 w-full animate-pulse rounded bg-border" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden posts-grid:block">
        <PostGridSkeleton />
      </div>
    </>
  );
}

export function PostGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3 rounded-xl border border-border bg-card p-5">
          <div className="h-4 w-24 animate-pulse rounded-full bg-border" />
          <div className="h-5 w-4/5 animate-pulse rounded bg-border" />
          <div className="h-4 w-full animate-pulse rounded bg-border" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-border" />
        </div>
      ))}
    </div>
  );
}

export function AuthorsSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-10 w-10 animate-pulse rounded-full bg-border" />
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded bg-border" />
            <div className="h-3 w-20 animate-pulse rounded bg-border" />
          </div>
        </div>
      ))}
    </div>
  );
}
