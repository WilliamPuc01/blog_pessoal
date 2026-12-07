import { createElement } from "react";
import { iconFor } from "@/lib/icons";

/** Ícone pela chave salva no banco (lib/icons.ts). Decorativo: aria-hidden. */
export default function IconByKey({ name, className }: { name: string | null | undefined; className?: string }) {
  return createElement(iconFor(name), { "aria-hidden": true, className });
}
