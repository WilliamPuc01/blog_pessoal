import rehypeShikiFromHighlighter from "@shikijs/rehype/core";
import type { Element } from "hast";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import type { HighlighterCore } from "shiki/core";
import type { PluggableList } from "unified";
import { CODE_THEME } from "@/lib/highlighter";
import CodeBlock from "./CodeBlock";
import MarkdownImage from "./MarkdownImage";
import rehypeUnwrapImages from "./rehypeUnwrapImages";

interface Props {
  content: string;
  /** Com highlighter, os blocos de código ganham cores (Shiki). Sem, aparecem sem cor. */
  highlighter?: HighlighterCore | null;
}

function languageOf(pre: Element | undefined): string | undefined {
  const code = pre?.children.find((c): c is Element => c.type === "element" && c.tagName === "code");
  const list = ([] as unknown[])
    // remark gera "className"; o Shiki gera "class"
    .concat(code?.properties.className ?? [], code?.properties.class ?? []).flatMap((c) => String(c).split(" "));
  return list.find((c) => c.startsWith("language-"))?.slice("language-".length);
}

function heading(Tag: "h2" | "h3"): Components["h2"] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- "node" não vai para o DOM
  return function Heading({ node, id, children, ...rest }) {
    return (
      <Tag id={id} {...rest}>
        {children}
        {id && (
          <a href={`#${id}`} className="md-anchor" aria-label="Link para esta seção">
            #
          </a>
        )}
      </Tag>
    );
  };
}

const components: Components = {
  h2: heading("h2"),
  h3: heading("h3"),
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  a({ node, href, children, ...rest }) {
    const external = !!href && /^https?:\/\//.test(href);
    return (
      <a href={href} {...rest} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  },
  pre({ node, children, ...rest }) {
    return (
      <CodeBlock language={languageOf(node)} preProps={rest}>
        {children}
      </CodeBlock>
    );
  },
  img({ src, alt, title }) {
    return typeof src === "string" ? <MarkdownImage src={src} alt={alt ?? ""} title={title} /> : null;
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  table({ node, ...rest }) {
    return (
      <div className="md-table">
        <table {...rest} />
      </div>
    );
  },
};

/**
 * Renderizador de Markdown único do blog: a página do post (servidor) e a pré-visualização
 * do admin (navegador) usam este mesmo componente, com os mesmos plugins e estilos (.md).
 * HTML cru no Markdown não é renderizado (sem rehype-raw) e o resultado passa pelo rehype-sanitize.
 */
export default function MarkdownRenderer({ content, highlighter }: Props) {
  const rehypePlugins: PluggableList = [rehypeSanitize, rehypeSlug, rehypeUnwrapImages];
  if (highlighter) {
    rehypePlugins.push([
      rehypeShikiFromHighlighter,
      highlighter,
      { theme: CODE_THEME, addLanguageClass: true, defaultLanguage: "text", fallbackLanguage: "text" },
    ] as unknown as PluggableList[number]);
  }

  return (
    <div className="md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={rehypePlugins} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
