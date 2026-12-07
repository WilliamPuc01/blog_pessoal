import type { Metadata } from "next";
import { Suspense } from "react";
import ApiErrorMessage from "@/components/ApiErrorMessage";
import Markdown from "@/components/Markdown";
import { TextSkeleton } from "@/components/Skeletons";
import ProfileCard from "@/components/about/ProfileCard";
import StackBadge from "@/components/about/StackBadge";
import { getProfile } from "@/lib/api";
import type { Profile } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getProfile().catch(() => null);
  return {
    title: "Sobre",
    description: p ? [p.name, p.title, p.location].filter(Boolean).join(" — ") : undefined,
  };
}

function AboutView({ profile }: { profile: Profile }) {
  return (
    <div className="grid gap-10 md:grid-cols-[230px_1fr] md:gap-12">
      {/* No mobile a coluna lateral vem primeiro (foto em cima) */}
      <aside className="md:sticky md:top-24 md:self-start">
        <ProfileCard profile={profile} />
      </aside>

      <div className="space-y-12">
        {profile.bio?.trim() && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Sobre mim</h2>
            <div className="about-bio">
              <Markdown>{profile.bio}</Markdown>
            </div>
          </section>
        )}

        {profile.stacks.length > 0 && (
          <section>
            <h2 className="mb-6 text-xl font-semibold">Stacks</h2>
            <div className="space-y-6">
              {profile.stacks.map((group) => (
                <div key={group.category}>
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">{group.category}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((s) => (
                      <StackBadge key={s.name} {...s} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

async function AboutContent() {
  let profile: Profile;
  try {
    profile = await getProfile();
  } catch (e) {
    return <ApiErrorMessage error={e} />;
  }
  return <AboutView profile={profile} />;
}

export default function AboutPage() {
  return (
    <Suspense fallback={<TextSkeleton />}>
      <AboutContent />
    </Suspense>
  );
}
