"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import {
  ApiError,
  adminCheckSlug,
  adminCreateCategory,
  adminCreatePost,
  adminDeleteCategory,
  adminDeletePost,
  adminSaveProfile,
  adminSetFeatured,
  adminUpdateCategory,
  adminUpdatePost,
  adminUploadImage,
} from "@/lib/api";
import type { AdminCategory, PostInput, PostStatus, Profile, SlugCheck } from "@/lib/types";

export interface PostFormState {
  message?: string;
  fieldErrors?: Record<string, string>;
}

/** Mensagem amigável de qualquer erro (deixa passar o redirect para /login). */
function errorMessage(e: unknown, fallback: string): string {
  unstable_rethrow(e);
  return e instanceof ApiError ? e.message : fallback;
}

function readPostForm(formData: FormData): PostInput {
  const get = (k: string) => String(formData.get(k) ?? "").trim();
  return {
    title: get("title"),
    slug: get("slug") || undefined,
    summary: get("summary") || undefined,
    content: String(formData.get("content") ?? ""),
    coverImage: get("coverImage") || undefined,
    status: (get("status") || "DRAFT") as PostStatus,
    featured: formData.get("featured") === "on",
    categoryName: get("categoryName") || undefined,
    categorySlug: get("categorySlug") || undefined,
    tags: get("tags")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    publishedAt: get("publishedAt") || undefined,
  };
}

function toState(e: unknown): PostFormState {
  unstable_rethrow(e); // sessão expirada -> redirect para /login
  if (e instanceof ApiError) return { message: e.message, fieldErrors: e.fieldErrors };
  return { message: "Erro inesperado ao salvar." };
}

export async function createPostAction(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  try {
    await adminCreatePost(readPostForm(formData));
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/", "layout");
  redirect("/admin"); // fora do try: redirect funciona lançando uma exceção interna
}

export async function updatePostAction(
  id: string,
  _prev: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  try {
    await adminUpdatePost(id, readPostForm(formData));
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function deletePostAction(id: string): Promise<{ error?: string }> {
  try {
    await adminDeletePost(id);
  } catch (e) {
    return { error: errorMessage(e, "Não foi possível excluir o post.") };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function toggleFeaturedAction(id: string, featured: boolean): Promise<{ error?: string }> {
  try {
    await adminSetFeatured(id, featured);
  } catch (e) {
    return { error: errorMessage(e, "Não foi possível alterar o destaque.") };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function checkSlugAction(slug: string, id?: string): Promise<SlugCheck | null> {
  if (!slug.trim()) return null;
  try {
    return await adminCheckSlug(slug, id);
  } catch (e) {
    unstable_rethrow(e);
    return null;
  }
}

// ===================== UPLOAD =====================

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** Recebe o campo "file" e devolve a URL pública. O backend valida o tipo real pelos bytes. */
export async function uploadImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Selecione uma imagem." };
  if (!IMAGE_TYPES.includes(file.type)) return { error: "Formato não suportado. Use JPG, PNG, WebP ou GIF." };
  if (file.size > 5 * 1024 * 1024) return { error: "A imagem deve ter no máximo 5 MB." };
  try {
    const { url } = await adminUploadImage(file);
    return { url };
  } catch (e) {
    return { error: errorMessage(e, "Falha ao enviar a imagem.") };
  }
}

// ===================== CATEGORIAS =====================

export async function createCategoryAction(name: string): Promise<{ category?: AdminCategory; error?: string }> {
  try {
    const category = await adminCreateCategory(name);
    revalidatePath("/", "layout");
    return { category };
  } catch (e) {
    return { error: errorMessage(e, "Não foi possível criar a categoria.") };
  }
}

export async function renameCategoryAction(
  id: string,
  name: string,
  slug?: string,
): Promise<{ category?: AdminCategory; error?: string }> {
  try {
    const category = await adminUpdateCategory(id, name, slug);
    revalidatePath("/", "layout");
    return { category };
  } catch (e) {
    return { error: errorMessage(e, "Não foi possível renomear a categoria.") };
  }
}

export async function deleteCategoryAction(id: string): Promise<{ error?: string }> {
  try {
    await adminDeleteCategory(id);
  } catch (e) {
    return { error: errorMessage(e, "Não foi possível excluir a categoria.") };
  }
  revalidatePath("/", "layout");
  return {};
}

// ===================== PÁGINA SOBRE =====================

export interface ProfileFormState {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
}

const EMAIL_RE = /^[^\s@:/]+@[^\s@:/]+\.[^\s@:/]+$/;

/** Um e-mail puro vira "mailto:<e-mail>" (o backend só aceita http(s):// ou mailto:). */
function normalizeLinkUrl(url: string): string {
  const trimmed = url.trim();
  return EMAIL_RE.test(trimmed) ? `mailto:${trimmed}` : url;
}

export async function saveProfileAction(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  let profile: Profile;
  try {
    profile = JSON.parse(String(formData.get("profile") ?? ""));
  } catch {
    return { message: "Dados inválidos." };
  }
  if (Array.isArray(profile.links)) {
    profile = { ...profile, links: profile.links.map((l) => ({ ...l, url: normalizeLinkUrl(String(l.url ?? "")) })) };
  }
  try {
    await adminSaveProfile(profile);
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ApiError) return { message: e.message, fieldErrors: e.fieldErrors };
    return { message: "Erro inesperado ao salvar." };
  }
  revalidatePath("/about");
  return { ok: true };
}
