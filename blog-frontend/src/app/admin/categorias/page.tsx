import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import CategoryManager from "@/components/admin/CategoryManager";
import { PostListSkeleton } from "@/components/Skeletons";
import { adminListCategories } from "@/lib/api";

export const metadata: Metadata = { title: "Categorias", robots: { index: false } };

async function Categories() {
  let categories;
  try {
    categories = await adminListCategories();
  } catch (e) {
    unstable_rethrow(e);
    return <ApiErrorMessage error={e} />;
  }
  return <CategoryManager initial={categories} />;
}

export default function CategoriesPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Categorias</h1>
      <Suspense fallback={<PostListSkeleton />}>
        <Categories />
      </Suspense>
    </>
  );
}
