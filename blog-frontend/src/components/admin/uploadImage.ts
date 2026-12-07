import { uploadImageAction } from "@/app/admin/actions";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const IMAGE_ACCEPT = TYPES.join(",");

/** Valida no navegador (o backend valida de novo pelos bytes) e envia. Devolve a URL ou lança Error. */
export async function uploadImage(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error("Formato não suportado. Use JPG, PNG, WebP ou GIF.");
  if (file.size > 5 * 1024 * 1024) throw new Error("A imagem deve ter no máximo 5 MB.");
  const body = new FormData();
  body.set("file", file);
  const res = await uploadImageAction(body);
  if (!res.url) throw new Error(res.error ?? "Falha ao enviar a imagem.");
  return res.url;
}

/** Legenda inicial a partir do nome do arquivo ("minha-foto_1.png" -> "minha foto 1"). */
export function captionFromFile(file: File): string {
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return !base || /^(image|imagem|screenshot|captura)( \d+)?$/i.test(base) ? "Descreva a imagem" : base;
}
