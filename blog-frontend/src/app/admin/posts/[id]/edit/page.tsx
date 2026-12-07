import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import PostForm from "@/components/admin/PostForm";
import { TextSkeleton } from "@/components/Skeletons";
import { adminGetPost, adminListCategories, adminListTags } from "@/lib/api";
import { updatePostAction } from "../../../actions";

export const metadata: Metadata = { title: "Editar post", robots: { index: false } };

type Params = Promise<{ id: string }>;

async function EditForm({ params }: { params: Params }) {
  const { id } = await params;
  let data;
  try {
    data = await Promise.all([adminGetPost(id), adminListCategories(), adminListTags()]);
  } catch (e) {
    unstable_rethrow(e);
    return <ApiErrorMessage error={e} />;
  }
  const [post, categories, tags] = data;
  if (!post) notFound();

  return (
    <PostForm
      action={updatePostAction.bind(null, id)}
      post={post}
      categories={categories}
      allTags={tags}
      now={new Date().toISOString()}
      submitLabel="Salvar alterações"
    />
  );
}

export default function EditPostPage({ params }: { params: Params }) {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Editar post</h1>
      <Suspense fallback={<TextSkeleton />}>
        <EditForm params={params} />
      </Suspense>
    </>
  );
}
