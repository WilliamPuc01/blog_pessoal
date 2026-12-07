import { LuMapPin } from "react-icons/lu";
import IconByKey from "@/components/IconByKey";
import type { Profile } from "@/lib/types";

/** Coluna lateral do /about: foto (ou iniciais), nome, título, local e links. */
export default function ProfileCard({ profile }: { profile: Profile }) {
  const initials =
    profile.initials ||
    profile.name
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <div className="flex flex-col items-center text-center md:items-start md:text-left">
      {/* Foto: cantos arredondados; sem foto: círculo roxo com as iniciais */}
      <div
        className={`relative h-40 w-40 shrink-0 overflow-hidden ring-2 ring-accent/40 shadow-[0_0_40px_-10px_var(--accent)] md:h-48 md:w-48 ${
          profile.photoUrl ? "rounded-3xl" : "rounded-full"
        }`}
      >
        {profile.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- upload do admin (/uploads) ou URL externa
          <img src={profile.photoUrl} alt={`Foto de ${profile.name}`} className="h-full w-full object-cover" />
        ) : (
          <div
            aria-label={profile.name}
            role="img"
            className="flex h-full w-full items-center justify-center bg-accent text-4xl font-bold tracking-wide text-on-accent"
          >
            {initials}
          </div>
        )}
      </div>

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
