import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import PostForm from "@/components/admin/PostForm";
import { TextSkeleton } from "@/components/Skeletons";
import { adminListCategories, adminListTags } from "@/lib/api";
import { createPostAction } from "../../actions";

export const metadata: Metadata = { title: "Novo post", robots: { index: false } };

async function NewForm() {
  let data;
  try {
    data = await Promise.all([adminListCategories(), adminListTags()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ApiErrorMessage error={e} />;
  }
  const [categories, tags] = data;
  // depois de ler dados da sessão (dinâmico), "agora" é o momento da requisição
  return (
    <PostForm action={createPostAction} categories={categories} allTags={tags} now={new Date().toISOString()} submitLabel="Criar post" />
  );
}

export default function NewPostPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Novo post</h1>
      <Suspense fallback={<TextSkeleton />}>
        <NewForm />
      </Suspense>
    </>
  );
}
