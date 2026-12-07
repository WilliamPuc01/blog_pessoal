"use client";

import { useRef, useState } from "react";
import { LuImage, LuTrash2, LuUpload } from "react-icons/lu";
import { errorClass, secondaryButton } from "./ui";
import { IMAGE_ACCEPT, uploadImage } from "./uploadImage";

interface Props {
  value: string;
  onChange: (url: string) => void;
  /** Formato da prévia: "wide" (capa) ou "square" (foto) */
  shape?: "wide" | "square";
  onBusyChange?: (busy: boolean) => void;
}

/** Upload com prévia: escolher arquivo, arrastar e soltar, remover. */
export default function ImageUpload({ value, onChange, shape = "wide", onBusyChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const send = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    onBusyChange?.(true);
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao enviar a imagem.");
    } finally {
      setBusy(false);
      onBusyChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const frame = shape === "wide" ? "aspect-[16/7] w-full" : "aspect-square w-40";

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          send(e.dataTransfer.files[0]);
        }}
        className={`relative flex ${frame} items-center justify-center overflow-hidden rounded-xl border-2 border-dashed ${
          over ? "border-accent bg-accent-soft" : "border-border bg-surface"
        }`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- prévia do upload
          <img src={value} alt="Prévia" className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 p-4 text-center text-sm text-muted">
            <LuImage aria-hidden className="h-6 w-6" />
            {busy ? "Enviando..." : "Arraste uma imagem ou escolha um arquivo"}
            <span className="text-xs">JPG, PNG, WebP ou GIF · até 5 MB</span>
          </div>
        )}
        {busy && value && (
          <div className="absolute inset-0 flex items-center justify-center bg-overlay text-sm text-on-accent">Enviando...</div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={secondaryButton} disabled={busy} onClick={() => inputRef.current?.click()}>
          <LuUpload aria-hidden className="h-4 w-4" />
          {value ? "Trocar imagem" : "Enviar imagem"}
        </button>
        {value && (
          <button type="button" className={secondaryButton} disabled={busy} onClick={() => onChange("")}>
            <LuTrash2 aria-hidden className="h-4 w-4" />
            Remover
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => send(e.target.files?.[0])}
        />
      </div>
      {error && <p className={errorClass}>{error}</p>}
    </div>
  );
}
