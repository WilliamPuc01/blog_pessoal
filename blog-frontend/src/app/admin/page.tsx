import type { Metadata } from "next";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import AdminPostsTable from "@/components/admin/AdminPostsTable";
import { PostListSkeleton } from "@/components/Skeletons";
import { adminListCategories, adminListPosts } from "@/lib/api";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

async function PostsData() {
  let data;
  try {
    data = await Promise.all([adminListPosts(), adminListCategories()]);
  } catch (e) {
    unstable_rethrow(e); // deixa passar o redirect para /login
    return <ApiErrorMessage error={e} />;
  }
  const [posts, categories] = data;
  return <AdminPostsTable posts={posts} categories={categories} />;
}

export default function AdminPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Posts</h1>
        <Link
          href="/admin/posts/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent hover:bg-accent-hover"
        >
          + Novo post
        </Link>
      </div>
      <Suspense fallback={<PostListSkeleton />}>
        <PostsData />
      </Suspense>
    </>
  );
}
