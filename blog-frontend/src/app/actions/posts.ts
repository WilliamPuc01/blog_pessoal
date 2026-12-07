"use server";

import { ApiError, getPosts } from "@/lib/api";
import { RECENT_PAGE_SIZE } from "@/lib/constants";
import type { Page, PostSummary } from "@/lib/types";

export type LoadMoreResult = { ok: true; data: Page<PostSummary> } | { ok: false; message: string };

const SLUG_RE = /^[a-z0-9-]{1,60}$/;

/** "Carregar mais" dos artigos recentes. Valida a entrada: Server Actions são endpoints públicos. */
export async function loadMorePosts(page: number, category?: string): Promise<LoadMoreResult> {
  if (!Number.isInteger(page) || page < 1 || page > 1000) return { ok: false, message: "Página inválida." };
  if (category !== undefined && !SLUG_RE.test(category)) return { ok: false, message: "Categoria inválida." };

  try {
    return { ok: true, data: await getPosts({ page, size: RECENT_PAGE_SIZE, category }) };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof ApiError && e.status === 503 ? e.message : "Não foi possível carregar mais artigos.",
    };
  }
}
