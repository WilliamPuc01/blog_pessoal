import Link from "next/link";
import { Suspense } from "react";
import IconByKey from "@/components/IconByKey";
import ProfilePhoto from "@/components/ProfilePhoto";
import { getProfile } from "@/lib/api";
import { profileInitials } from "@/lib/format";

/** Quadrado da foto: 200px no celular, até 340px no desktop. */
const photoClass = "aspect-square w-[200px] rounded-[22px] md:w-full md:max-w-[340px]";

const buttonBase = "inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium";

/** Foto da página Sobre (mesmo estilo do /about); sem foto, as iniciais no mesmo quadrado. */
async function HeroPhoto() {
  const profile = await getProfile().catch(() => null);
  return (
    <ProfilePhoto
      src={profile?.photoUrl ?? null}
      alt="Foto de William Nakao"
      initials={profile ? profileInitials(profile) : ""}
      className={photoClass}
      initialsClassName="text-5xl md:text-7xl"
      sizes="(min-width: 768px) 340px, 200px"
      preload // acima da dobra (substitui o antigo `priority`, deprecado no Next 16)
    />
  );
}

/** Links cadastrados na página Sobre (GitHub, LinkedIn, E-mail...). */
async function HeroLinks() {
  const profile = await getProfile().catch(() => null);
  if (!profile?.links.length) return null;

  return (
    <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-start">
      {profile.links.map(({ label, url, icon }) => {
        const external = url.startsWith("http");
        return (
          <li key={label + url}>
            <a
              href={url}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="flex items-center gap-2 text-sm text-muted hover:text-accent-text"
            >
              <IconByKey name={icon} className="h-4 w-4" />
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Bloco de apresentação no topo da home: texto à esquerda, foto à direita (empilha no celular, foto em cima). */
export default function HomeHero() {
  return (
    <section className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,340px)] md:gap-12">
      <div className="text-center md:text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-text">Backend · Dados · Testes</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Olá, eu sou o William Nakao</h1>
        <p className="mx-auto mt-4 max-w-xl text-muted md:mx-0">
          Desenvolvedor backend e estudante de Engenharia de Software na PUC-Campinas. Aqui eu registro estudos,
          projetos e o que venho aprendendo.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
          <Link href="/posts" className={`${buttonBase} bg-accent text-on-accent hover:bg-accent-hover`}>
            Ver posts
          </Link>
          <Link
            href="/about"
            className={`${buttonBase} border border-border bg-surface hover:border-accent hover:text-accent-text`}
          >
            Sobre mim
          </Link>
        </div>

        <Suspense fallback={null}>
          <HeroLinks />
        </Suspense>
      </div>

      <div className="order-first flex justify-center md:order-none md:justify-end">
        <Suspense fallback={<div className={`${photoClass} animate-pulse bg-accent-soft`} />}>
          <HeroPhoto />
        </Suspense>
      </div>
    </section>
  );
}
