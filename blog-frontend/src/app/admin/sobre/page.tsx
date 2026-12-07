import type { Metadata } from "next";
import { unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import ProfileForm from "@/components/admin/ProfileForm";
import { TextSkeleton } from "@/components/Skeletons";
import { getProfile } from "@/lib/api";
import { requireToken } from "@/lib/session";

export const metadata: Metadata = { title: "Página Sobre", robots: { index: false } };

async function Form() {
  let profile;
  try {
    await requireToken();
    profile = await getProfile();
  } catch (e) {
    unstable_rethrow(e);
    return <ApiErrorMessage error={e} />;
  }
  return <ProfileForm initial={profile} />;
}

export default function AdminAboutPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Página Sobre</h1>
      <Suspense fallback={<TextSkeleton />}>
        <Form />
      </Suspense>
    </>
  );
}
