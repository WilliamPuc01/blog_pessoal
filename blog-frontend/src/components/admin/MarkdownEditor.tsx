"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  LuBold,
  LuCode,
  LuHeading2,
  LuHeading3,
  LuImage,
  LuItalic,
  LuLink,
  LuList,
  LuListOrdered,
  LuSquareCode,
  LuTable,
  LuTextQuote,
} from "react-icons/lu";
import MarkdownPreview from "@/components/markdown/MarkdownPreview";
import { CODE_LANGUAGES } from "@/lib/highlighter";
import { countWords, extractHeadings, readingTime } from "@/lib/markdown";
import { errorClass, inputClass } from "./ui";
import { IMAGE_ACCEPT, captionFromFile, uploadImage } from "./uploadImage";

interface Props {
  name: string;
  value: string;
  onChange: (value: string) => void;
  /** Mostra o sumário (H2/H3) ao lado e o contador de leitura */
  withOutline?: boolean;
  minHeight?: number;
  onBusyChange?: (busy: boolean) => void;
  id?: string;
}

type Mode = "write" | "split" | "preview";

type ToolId = "h2" | "h3" | "bold" | "italic" | "link" | "code" | "ul" | "ol" | "quote" | "table" | "image";

const TOOLS: { id: ToolId; label: string; icon: IconType; key?: string }[] = [
  { id: "h2", label: "Título (H2)", icon: LuHeading2 },
  { id: "h3", label: "Subtítulo (H3)", icon: LuHeading3 },
  { id: "bold", label: "Negrito", icon: LuBold, key: "Ctrl+B" },
  { id: "italic", label: "Itálico", icon: LuItalic, key: "Ctrl+I" },
  { id: "link", label: "Link", icon: LuLink, key: "Ctrl+K" },
  { id: "code", label: "Código inline", icon: LuCode },
  { id: "ul", label: "Lista", icon: LuList },
  { id: "ol", label: "Lista numerada", icon: LuListOrdered },
  { id: "quote", label: "Citação", icon: LuTextQuote },
  { id: "table", label: "Tabela", icon: LuTable },
  { id: "image", label: "Imagem", icon: LuImage },
];

/**
 * Editor de Markdown: toolbar, atalhos (Ctrl+B/I/K), imagens por botão, colar ou arrastar,
 * e pré-visualização com o MESMO renderizador da página pública.
 * As edições usam execCommand("insertText") para manter o desfazer (Ctrl+Z) do navegador.
 */
export default function MarkdownEditor({ name, value, onChange, withOutline = false, minHeight = 520, onBusyChange, id }: Props) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // valor mais recente, para quando um upload termina depois de outras edições
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const uploadSeq = useRef(0);
  const pending = useRef(0);
  const [mode, setMode] = useState<Mode>("write");
  const [codeLang, setCodeLang] = useState("ts");
  const [uploads, setUploads] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const headings = useMemo(() => (withOutline ? extractHeadings(value) : []), [value, withOutline]);
  const words = useMemo(() => countWords(value), [value]);

  // ---------- edição ----------

  /** Substitui a seleção atual por `text`; seleciona [selFrom, selTo) relativos ao início do texto inserido. */
  const insert = (text: string, selFrom?: number, selTo?: number) => {
    const el = ta.current;
    if (!el) return;
    el.focus();
    const start = el.selectionStart;
    if (!document.execCommand("insertText", false, text)) {
      el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
      onChange(el.value);
    }
    if (selFrom != null) el.setSelectionRange(start + selFrom, start + (selTo ?? selFrom));
  };

  const selection = () => {
    const el = ta.current!;
    return { s: el.selectionStart, e: el.selectionEnd, text: el.value.slice(el.selectionStart, el.selectionEnd) };
  };

  const wrap = (before: string, after: string, placeholder: string) => {
    const { text } = selection();
    const body = text || placeholder;
    insert(before + body + after, before.length, before.length + body.length);
  };

  /** Aplica um prefixo a cada linha selecionada (títulos, listas, citação). Repetir remove. */
  const prefixLines = (prefix: (i: number) => string, strip: RegExp) => {
    const el = ta.current!;
    const v = el.value;
    const ls = v.lastIndexOf("\n", el.selectionStart - 1) + 1;
    let le = v.indexOf("\n", el.selectionEnd === el.selectionStart ? el.selectionEnd : el.selectionEnd - 1);
    if (le === -1) le = v.length;
    const lines = v.slice(ls, le).split("\n");
    const already = lines.every((l, i) => l.startsWith(prefix(i)));
    const out = lines.map((l, i) => (already ? l.slice(prefix(i).length) : prefix(i) + l.replace(strip, ""))).join("\n");
    el.setSelectionRange(ls, le);
    insert(out, out.length);
  };

  /** Insere um bloco separado por linhas em branco. */
  const block = (text: string, selFrom?: number, selTo?: number) => {
    const el = ta.current!;
    const before = el.value.slice(0, el.selectionStart);
    const after = el.value.slice(el.selectionEnd);
    const pre = !before ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const post = after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
    insert(pre + text + post, selFrom != null ? pre.length + selFrom : undefined, selTo != null ? pre.length + selTo : undefined);
  };

  const heading = (level: 2 | 3) => prefixLines(() => "#".repeat(level) + " ", /^#{1,6}\s+/);

  const link = () => {
    const { text } = selection();
    if (text && /^https?:\/\//.test(text)) insert(`[texto](${text})`, 1, 6);
    else {
      const label = text || "texto do link";
      insert(`[${label}](https://)`, label.length + 3, label.length + 11);
    }
  };

  const codeBlock = () => {
    const { text } = selection();
    const body = text || "código aqui";
    const open = "```" + codeLang + "\n";
    block(open + body + "\n```", open.length, open.length + body.length);
  };

  const table = () =>
    block("| Coluna 1 | Coluna 2 |\n| --- | --- |\n| Valor | Valor |\n| Valor | Valor |", 2, 10);

  // ---------- imagens ----------

  const uploadFiles = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (!images.length) return;
    setError(null);
    for (const file of images) {
      const token = `![Enviando ${file.name}…](#upload-${++uploadSeq.current})`;
      block(token);
      valueRef.current = ta.current?.value ?? valueRef.current;
      setUploads(++pending.current);
      onBusyChange?.(true);
      try {
        const url = await uploadImage(file);
        onChange(valueRef.current.replace(token, `![${captionFromFile(file)}](${url})`));
      } catch (e) {
        onChange(valueRef.current.replace(token + "\n\n", "").replace(token, ""));
        setError(e instanceof Error ? e.message : "Falha ao enviar a imagem.");
      } finally {
        setUploads(--pending.current);
        if (pending.current === 0) onBusyChange?.(false);
      }
    }
  };

  // ---------- toolbar ----------

  const LIST = /^\s*(?:[-*+]|\d+\.)\s+/;
  const runTool = (id: ToolId) => {
    switch (id) {
      case "h2": return heading(2);
      case "h3": return heading(3);
      case "bold": return wrap("**", "**", "texto");
      case "italic": return wrap("*", "*", "texto");
      case "link": return link();
      case "code": return wrap("`", "`", "código");
      case "ul": return prefixLines(() => "- ", LIST);
      case "ol": return prefixLines((i) => `${i + 1}. `, LIST);
      case "quote": return prefixLines(() => "> ", /^>\s?/);
      case "table": return table();
      case "image": return fileRef.current?.click();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "b") wrap("**", "**", "texto");
    else if (k === "i") wrap("*", "*", "texto");
    else if (k === "k") link();
    else return;
    e.preventDefault();
  };

  /** Clique no sumário: leva o cursor (e a rolagem) até o título. */
  const goToLine = (line: number) => {
    const el = ta.current;
    if (!el) return;
    if (mode === "preview") setMode("write");
    requestAnimationFrame(() => {
      const offset = el.value.split("\n").slice(0, line).reduce((n, l) => n + l.length + 1, 0);
      el.focus();
      el.setSelectionRange(offset, offset);
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 24;
      el.scrollTop = Math.max(0, line * lh - 48);
    });
  };

  const tabBtn = (m: Mode, label: string, extra = "") => (
    <button
      type="button"
      onClick={() => setMode(m)}
      aria-pressed={mode === m}
      className={`rounded-md px-2.5 py-1 ${extra} ${mode === m ? "bg-accent-soft font-medium text-accent-text" : "text-muted hover:text-foreground"}`}
    >
      {label}
    </button>
  );

  const preview: ReactNode = (
    <div
      className="overflow-auto rounded-lg border border-border bg-background p-5 sm:p-6"
      style={{ minHeight, maxHeight: mode === "split" ? minHeight + 200 : undefined }}
    >
      <MarkdownPreview content={value} />
    </div>
  );

  return (
    // No "lado a lado" o sumário desce para baixo do editor, para sobrar largura às duas colunas
    <div className={withOutline && mode !== "split" ? "xl:grid xl:grid-cols-[minmax(0,1fr)_200px] xl:gap-6" : ""}>
      <div className="min-w-0">
        {/* Barra: abas + toolbar */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-lg border border-border bg-surface p-0.5 text-sm" role="group" aria-label="Modo do editor">
            {tabBtn("write", "Escrever")}
            {tabBtn("split", "Lado a lado", "hidden lg:block")}
            {tabBtn("preview", "Pré-visualizar")}
          </div>
          <p className="text-xs text-muted" aria-live="polite">
            {uploads > 0 ? `Enviando ${uploads} imagem${uploads > 1 ? "ns" : ""}…` : `${words} palavras · ${readingTime(value)} min de leitura`}
          </p>
        </div>

        <div
          className={`flex flex-wrap items-center gap-0.5 rounded-t-lg border border-b-0 border-border bg-surface px-1.5 py-1 ${
            mode === "preview" ? "hidden" : ""
          }`}
          role="toolbar"
          aria-label="Formatação"
        >
          {TOOLS.map(({ id, label, icon: Icon, key }) => (
            <button
              key={id}
              type="button"
              onMouseDown={(e) => e.preventDefault()} // mantém a seleção do textarea
              onClick={() => runTool(id)}
              title={key ? `${label} (${key})` : label}
              aria-label={label}
              className="rounded-md p-2 text-muted hover:bg-accent-soft hover:text-accent-text"
            >
              <Icon aria-hidden className="h-4 w-4" />
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-border" aria-hidden />
          <div className="flex items-center">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={codeBlock}
              title="Bloco de código"
              aria-label="Bloco de código"
              className="rounded-md p-2 text-muted hover:bg-accent-soft hover:text-accent-text"
            >
              <LuSquareCode aria-hidden className="h-4 w-4" />
            </button>
            <select
              value={codeLang}
              onChange={(e) => setCodeLang(e.target.value)}
              aria-label="Linguagem do bloco de código"
              className="rounded-md bg-transparent py-1 pl-1 pr-1 text-xs text-muted outline-none hover:text-foreground"
            >
              {CODE_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
              <option value="">Sem linguagem</option>
            </select>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              uploadFiles([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </div>

        <div className={mode === "split" ? "grid grid-cols-2 gap-4" : ""}>
          {/* o textarea fica sempre no DOM: é ele que vai no envio do formulário */}
          <textarea
            id={id}
            ref={ta}
            name={name}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onPaste={(e) => {
              const files = [...e.clipboardData.files];
              if (files.some((f) => f.type.startsWith("image/"))) {
                e.preventDefault();
                uploadFiles(files);
              }
            }}
            onDragOver={(e) => e.dataTransfer.types.includes("Files") && e.preventDefault()}
            onDrop={(e) => {
              if (!e.dataTransfer.files.length) return;
              e.preventDefault();
              uploadFiles([...e.dataTransfer.files]);
            }}
            spellCheck
            style={{ minHeight, height: mode === "split" ? minHeight + 200 : undefined }}
            className={`${inputClass} block resize-y rounded-t-none font-mono leading-relaxed ${mode === "preview" ? "hidden" : ""}`}
          />
          {mode !== "write" && preview}
        </div>
        <p className="mt-1.5 text-xs text-muted">
          Markdown · cole (Ctrl+V) ou arraste imagens para enviar · Ctrl+B negrito · Ctrl+I itálico · Ctrl+K link
        </p>
        {error && <p className={errorClass}>{error}</p>}
      </div>

      {withOutline && (
        <aside className={mode === "split" ? "mt-4" : "mt-4 xl:mt-0"} aria-label="Sumário do conteúdo">
          <div className={mode === "split" ? "" : "xl:sticky xl:top-24"}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Nesta página</p>
            {headings.length ? (
              <ul className="border-l border-border text-sm">
                {headings.map((h, i) => (
                  <li key={`${h.id}-${i}`}>
                    <button
                      type="button"
                      onClick={() => goToLine(h.line)}
                      className={`-ml-px block w-full border-l-2 border-transparent py-1 text-left leading-snug text-muted hover:border-accent hover:text-foreground ${
                        h.depth === 3 ? "pl-7" : "pl-4"
                      }`}
                    >
                      {h.text}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted">Use H2 e H3 (## e ###) para montar o sumário do post.</p>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
