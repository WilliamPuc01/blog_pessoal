import type { HighlighterCore } from "shiki/core";

/** Tema dos blocos de código (o fundo vem do token --code-bg, igual nos dois temas). */
export const CODE_THEME = "github-dark";

/** Linguagens do realce (e do seletor do editor). Outras aparecem sem cor. */
export const CODE_LANGUAGES = [
  { id: "ts", label: "TypeScript" },
  { id: "tsx", label: "TSX" },
  { id: "js", label: "JavaScript" },
  { id: "jsx", label: "JSX" },
  { id: "java", label: "Java" },
  { id: "python", label: "Python" },
  { id: "bash", label: "Bash" },
  { id: "json", label: "JSON" },
  { id: "sql", label: "SQL" },
  { id: "css", label: "CSS" },
  { id: "html", label: "HTML" },
  { id: "yaml", label: "YAML" },
  { id: "dockerfile", label: "Dockerfile" },
  { id: "md", label: "Markdown" },
] as const;

const LABELS: Record<string, string> = {
  ...Object.fromEntries(CODE_LANGUAGES.map((l) => [l.id, l.label])),
  typescript: "TypeScript",
  javascript: "JavaScript",
  py: "Python",
  sh: "Bash",
  shell: "Bash",
  shellscript: "Bash",
  zsh: "Bash",
  yml: "YAML",
  docker: "Dockerfile",
  markdown: "Markdown",
};

/** Nome amigável para o canto do bloco de código ("" para texto puro). */
export function languageLabel(lang: string | undefined): string {
  if (!lang || ["text", "txt", "plain", "plaintext"].includes(lang)) return "";
  return LABELS[lang.toLowerCase()] ?? lang;
}

let promise: Promise<HighlighterCore> | null = null;

/**
 * Highlighter do Shiki com o motor JavaScript (sem WebAssembly) e só as linguagens acima.
 * Uma instância por processo (servidor) ou por aba (preview do admin).
 */
export function getHighlighter(): Promise<HighlighterCore> {
  promise ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]);
    return createHighlighterCore({
      themes: [import("shiki/themes/github-dark.mjs")],
      langs: [
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/tsx.mjs"),
        import("shiki/langs/javascript.mjs"),
        import("shiki/langs/jsx.mjs"),
        import("shiki/langs/java.mjs"),
        import("shiki/langs/python.mjs"),
        import("shiki/langs/shellscript.mjs"),
        import("shiki/langs/json.mjs"),
        import("shiki/langs/sql.mjs"),
        import("shiki/langs/css.mjs"),
        import("shiki/langs/html.mjs"),
        import("shiki/langs/yaml.mjs"),
        import("shiki/langs/dockerfile.mjs"),
        import("shiki/langs/markdown.mjs"),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  promise.catch(() => {
    promise = null; // permite tentar de novo
  });
  return promise;
}
