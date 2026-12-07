import Link from "next/link";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import { getPosts } from "@/lib/api";
import { RECENT_PAGE_SIZE } from "@/lib/constants";
import RecentArticles from "./RecentArticles";

/** Busca a primeira página no servidor; o restante ("Carregar mais") é feito no cliente. */
export default async function RecentSection({ category }: { category?: string }) {
  let initial;
  try {
    initial = await getPosts({ page: 0, size: RECENT_PAGE_SIZE, category });
  } catch (e) {
    return <ApiErrorMessage error={e} />;
  }

  if (!initial.content.length) {
    return (
      <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted">
        {category ? (
          <>
            Nenhum artigo nesta categoria.{" "}
            <Link href="/#recentes" scroll={false} className="text-accent-text hover:underline">
              Ver todos
            </Link>
          </>
        ) : (
          "Nenhum artigo publicado ainda."
        )}
      </div>
    );
  }

  return <RecentArticles initial={initial} category={category} />;
}
