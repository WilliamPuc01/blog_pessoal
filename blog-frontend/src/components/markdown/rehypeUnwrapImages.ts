import type { Element, ElementContent, Root, RootContent } from "hast";

/**
 * Parágrafo que só tem imagem(ns) vira as próprias imagens: assim cada uma pode virar
 * um <figure> (que não pode ficar dentro de <p>).
 */
export default function rehypeUnwrapImages() {
  const isBlank = (n: ElementContent) => n.type === "text" && !n.value.trim();
  const onlyImages = (el: Element) =>
    el.tagName === "p" &&
    el.children.some((c) => c.type === "element" && c.tagName === "img") &&
    el.children.every((c) => isBlank(c) || (c.type === "element" && c.tagName === "img"));

  const walk = (node: Root | Element) => {
    const out: (RootContent | ElementContent)[] = [];
    for (const child of node.children) {
      if (child.type === "element" && onlyImages(child)) {
        out.push(...child.children.filter((c) => !isBlank(c)));
      } else {
        if (child.type === "element") walk(child);
        out.push(child);
      }
    }
    node.children = out as typeof node.children;
  };
  return (tree: Root) => walk(tree);
}
