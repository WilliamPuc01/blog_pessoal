import ApiErrorMessage from "@/components/ApiErrorMessage";
import { getPosts } from "@/lib/api";
import { FEATURED_LIMIT } from "@/lib/constants";
import FeaturedCard from "./FeaturedCard";
import FeaturedCarousel from "./FeaturedCarousel";

/** Largura de cada item do carrossel: 1 / 2 / 3 por vez (gap-4 = 1rem). */
const carouselItemClass =
  "w-full shrink-0 snap-start md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]";

/** Seção "Destaques": some quando não há posts marcados como destaque. */
export default async function FeaturedSection() {
  let posts;
  try {
    posts = (await getPosts({ featured: true, size: FEATURED_LIMIT })).content;
  } catch (e) {
    return (
      <section>
        <h2 className="mb-4 text-xl font-semibold">Destaques</h2>
        <ApiErrorMessage error={e} />
      </section>
    );
  }
  if (!posts.length) return null;

  return (
    <FeaturedCarousel total={posts.length}>
      {posts.map((p, i) => (
        <li key={p.id} className={carouselItemClass} aria-roledescription="slide" aria-label={`${i + 1} de ${posts.length}`}>
          <FeaturedCard post={p} />
        </li>
      ))}
    </FeaturedCarousel>
  );
}
