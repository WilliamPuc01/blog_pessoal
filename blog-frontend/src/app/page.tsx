import { Suspense } from "react";
import { AuthorsSkeleton, FeaturedSkeleton, RecentSkeleton } from "@/components/Skeletons";
import AuthorsSection from "@/components/home/AuthorsSection";
import CategoryFilter, { CategoryFilterSkeleton } from "@/components/home/CategoryFilter";
import FeaturedSection from "@/components/home/FeaturedSection";
import NewsletterForm from "@/components/home/NewsletterForm";
import RecentSection from "@/components/home/RecentSection";
import ViewToggle from "@/components/home/ViewToggle";

type SearchParams = Promise<{ category?: string | string[] }>;

async function RecentArticlesArea({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).category;
  const category = (Array.isArray(raw) ? raw[0] : raw)?.trim() || undefined;

  return (
    <>
      <Suspense fallback={<CategoryFilterSkeleton />}>
        <CategoryFilter active={category} />
      </Suspense>
      {/* key: trocar de categoria reinicia a lista e mostra o skeleton */}
      <Suspense key={category ?? ""} fallback={<RecentSkeleton />}>
        <RecentSection category={category} />
      </Suspense>
    </>
  );
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-14">
      <section>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Olá, eu sou o William</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Eu sou engenheiro de software. Aqui eu registro estudos, projetos e o que venho aprendendo.
        </p>
      </section>

      {/* Some sozinha quando não há destaques */}
      <Suspense fallback={<FeaturedSkeleton />}>
        <FeaturedSection />
      </Suspense>

      <section id="recentes" aria-labelledby="recentes-titulo" className="scroll-mt-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="recentes-titulo" className="text-xl font-semibold">
            Artigos recentes
          </h2>
          <ViewToggle />
        </div>
        <Suspense fallback={<><CategoryFilterSkeleton /><RecentSkeleton /></>}>
          <RecentArticlesArea searchParams={searchParams} />
        </Suspense>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6 card-shadow">
          <h2 className="mb-4 text-lg font-semibold">Autores</h2>
          <Suspense fallback={<AuthorsSkeleton />}>
            <AuthorsSection />
          </Suspense>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 card-shadow">
          <h2 className="text-lg font-semibold">Newsletter</h2>
          <p className="mb-4 mt-1 text-sm text-muted">
            Receba os novos posts por e-mail. Sem spam, e dá para sair quando quiser.
          </p>
          <NewsletterForm />
        </section>
      </div>
    </div>
  );
}
