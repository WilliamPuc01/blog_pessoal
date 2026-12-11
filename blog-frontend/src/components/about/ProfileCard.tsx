import { LuMapPin } from "react-icons/lu";
import IconByKey from "@/components/IconByKey";
import ProfilePhoto from "@/components/ProfilePhoto";
import { profileInitials } from "@/lib/format";
import type { Profile } from "@/lib/types";

/** Coluna lateral do /about: foto (ou iniciais), nome, título, local e links. */
export default function ProfileCard({ profile }: { profile: Profile }) {
  return (
    <div className="flex flex-col items-center text-center md:items-start md:text-left">
      {/* Foto: cantos arredondados; sem foto: círculo roxo com as iniciais */}
      <ProfilePhoto
        src={profile.photoUrl}
        alt={profile.photoUrl ? `Foto de ${profile.name}` : profile.name}
        initials={profileInitials(profile)}
        className={`h-40 w-40 md:h-48 md:w-48 ${profile.photoUrl ? "rounded-3xl" : "rounded-full"}`}
        sizes="(min-width: 768px) 192px, 160px"
        preload
      />

      <h1 className="mt-5 text-2xl font-bold tracking-tight">{profile.name}</h1>
      {profile.title && <p className="mt-1 text-sm font-medium text-accent-text">{profile.title}</p>}
      {profile.location && (
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <LuMapPin aria-hidden className="h-4 w-4" />
          {profile.location}
        </p>
      )}

      {profile.links.length > 0 && (
        <ul className="mt-5 flex flex-wrap justify-center gap-2 md:flex-col md:gap-1">
          {profile.links.map(({ label, url, icon }) => {
            const external = url.startsWith("http");
            return (
              <li key={label + url}>
                <a
                  href={url}
                  {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex items-center gap-2 rounded-lg p-2 text-sm text-muted hover:bg-accent-soft hover:text-accent-text md:px-2 md:py-1.5"
                  aria-label={label}
                >
                  <IconByKey name={icon} className="h-5 w-5 md:h-4 md:w-4" />
                  <span className="sr-only md:not-sr-only">{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
