import GithubSlugger from "github-slugger";

/** Item do sumário ("Nesta página"). O id é o mesmo que o rehype-slug gera no HTML. */
export interface Heading {
  depth: 2 | 3;
  text: string;
  id: string;
  /** Linha (0-based) no Markdown: o editor usa para posicionar o cursor */
  line: number;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const ATX = /^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;

/** Texto puro de um trecho Markdown inline (o que o rehype-slug enxerga no heading). */
export function inlineToText(md: string): string {
  const codes: string[] = [];
  return md
    .replace(/`([^`]*)`/g, (_, c: string) => `\u0000${codes.push(c) - 1}\u0000`)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // imagem não tem texto
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // link -> texto
    .replace(/<[^>]+>/g, "")
    .replace(/(\*\*|__|~~)(.+?)\1/g, "$2")
    .replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, "$1$2")
    .replace(/(^|\W)_(?!\s)(.+?)_(?!\w)/g, "$1$2")
    .replace(/\\([\\`*_{}[\]()#+\-.!~|])/g, "$1") // escapes: \* -> *
    .replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)])
    .trim();
}

/** Itera as linhas fora de blocos de código. */
function* proseLines(md: string): Generator<[string, number]> {
  let fence: { char: string; len: number } | null = null;
  const lines = md.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(FENCE);
    if (m) {
      const char = m[1][0];
      const len = m[1].length;
      if (!fence) fence = { char, len };
      else if (char === fence.char && len >= fence.len && /^\s*$/.test(lines[i].slice(lines[i].indexOf(m[1]) + len)))
        fence = null;
      continue;
    }
    if (!fence) yield [lines[i], i];
  }
}

/** H2/H3 do conteúdo, com os mesmos ids do rehype-slug (todos os níveis contam para ids repetidos). */
export function extractHeadings(md: string): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  for (const [line, i] of proseLines(md)) {
    const m = line.match(ATX);
    if (!m) continue;
    const text = inlineToText(m[2]);
    const id = slugger.slug(text);
    const depth = m[1].length;
    if (depth === 2 || depth === 3) out.push({ depth, text, id, line: i });
  }
  return out;
}

/** Palavras do texto (sem a sintaxe Markdown; blocos de código contam). */
export function countWords(md: string): number {
  const text = md
    .replace(/```[^\n]*\n|```|~~~/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|~\-[\]()]+/g, " ");
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Minutos de leitura (200 palavras/min, mínimo 1). */
export function readingTime(md: string): number {
  return Math.max(1, Math.round(countWords(md) / 200));
}
