"use client";

import { useRef } from "react";
import { LuX } from "react-icons/lu";

interface Props {
  src: string;
  alt: string;
  title?: string;
}

/** Imagem do conteúdo: moldura + legenda (alt). Clique abre em tela cheia (lightbox com <dialog>). */
export default function MarkdownImage({ src, alt, title }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const caption = title || alt;

  return (
    <figure className="md-figure">
      <button type="button" className="md-figure-open" onClick={() => dialogRef.current?.showModal()}>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagens do conteúdo (uploads ou URLs externas) */}
        <img src={src} alt={alt} loading="lazy" />
        <span className="sr-only">Ampliar imagem</span>
      </button>
      {caption && <figcaption>{caption}</figcaption>}

      <dialog
        ref={dialogRef}
        className="md-lightbox"
        aria-label={alt || "Imagem ampliada"}
        // clique fora da imagem fecha
        onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
      >
        <button type="button" className="md-lightbox-close" onClick={() => dialogRef.current?.close()} aria-label="Fechar">
          <LuX aria-hidden />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element -- mesma imagem, ampliada */}
        <img src={src} alt={alt} />
        {caption && <p>{caption}</p>}
      </dialog>
    </figure>
  );
}
