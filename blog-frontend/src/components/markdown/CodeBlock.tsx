"use client";

import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { LuCheck, LuCopy } from "react-icons/lu";
import { languageLabel } from "@/lib/highlighter";

interface Props {
  language?: string;
  preProps: Omit<ComponentProps<"pre">, "children">;
  children: ReactNode;
}

/** Bloco de código: nome da linguagem no canto e botão de copiar. */
export default function CodeBlock({ language, preProps, children }: Props) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const label = languageLabel(language);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(preRef.current?.innerText.replace(/\n$/, "") ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* sem permissão de clipboard: ignora */
    }
  };

  return (
    <div className="md-code">
      <div className="md-code-bar">
        <span>{label}</span>
        <button type="button" onClick={copy} aria-label={copied ? "Copiado" : "Copiar código"}>
          {copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
          <span>{copied ? "Copiado" : "Copiar"}</span>
        </button>
      </div>
      <pre ref={preRef} {...preProps} tabIndex={0}>
        {children}
      </pre>
    </div>
  );
}
