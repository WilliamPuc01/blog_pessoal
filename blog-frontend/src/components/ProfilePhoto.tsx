import Image from "next/image";

/** Borda roxa fina + brilho roxo em volta (só tokens do tema). */
const glowClass = "ring-2 ring-accent/40 shadow-[0_0_40px_-10px_var(--accent)]";

interface ProfilePhotoProps {
  /** URL da foto (/uploads ou bucket S3/R2); sem foto, mostra as iniciais. */
  src: string | null;
  alt: string;
  initials: string;
  /** Tamanho e raio dos cantos (ex.: "h-40 w-40 rounded-3xl"). */
  className: string;
  /** Tamanho do texto das iniciais. */
  initialsClassName?: string;
  /** Larguras em que a foto aparece, para o srcset. */
  sizes: string;
  /** Pré-carrega a imagem (use quando estiver acima da dobra). */
  preload?: boolean;
}

/** Foto de perfil usada na home (hero) e no /about. */
export default function ProfilePhoto({ src, alt, initials, className, initialsClassName = "text-4xl", sizes, preload }: ProfilePhotoProps) {
  return (
    <div className={`relative shrink-0 overflow-hidden ${glowClass} ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          // A foto vem de /uploads ou do bucket S3/R2 configurado no backend: servida como está
          unoptimized
          className="object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className={`flex h-full w-full items-center justify-center bg-accent font-bold tracking-wide text-on-accent ${initialsClassName}`}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
