import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireToken } from "./session";
import type {
  AdjacentPosts,
  AdminCategory,
  AuthorSummary,
  Category,
  LoginResponse,
  Page,
  Post,
  PostInput,
  PostSummary,
  Profile,
  SlugCheck,
} from "./types";

/**
 * Cliente da API Spring Boot.
 * Roda só no servidor do Next (Server Components e Server Actions),
 * então o navegador nunca fala direto com a API: sem CORS, e o JWT fica
 * guardado em cookie httpOnly (ver session.ts).
 */
const API_URL = (process.env.API_URL ?? "http://localhost:8080/api").replace(/\/$/, "");

/**
 * Repassa ao backend o IP de quem está no navegador (limite de tentativas de login e de inscrições).
 * Sem isso, o backend veria todas as requisições vindo do servidor do Next.
 * O segredo compartilhado (INTERNAL_API_SECRET) prova que o cabeçalho veio daqui.
 * x-forwarded-for / x-real-ip são definidos pela hospedagem (ex.: Vercel); o 1º IP é o do visitante.
 */
async function clientIpHeaders(): Promise<Record<string, string>> {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return {};
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim();
  if (!ip) return {};
  return { "X-Client-IP": ip, "X-Internal-Secret": secret };
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Erros de validação por campo (vindos do GlobalExceptionHandler) */
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    // FormData (upload): o fetch define o Content-Type multipart com o boundary
    const isForm = init?.body instanceof FormData;
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: isForm ? init?.headers : { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    // Em produção não revela o endereço interno do backend para o visitante
    throw new ApiError(
      503,
      process.env.NODE_ENV === "production"
        ? "O serviço está indisponível no momento. Tente novamente em instantes."
        : `Não foi possível conectar à API em ${API_URL}. O backend está rodando?`,
    );
  }

  if (!res.ok) {
    // Backend responde no formato ProblemDetail: { detail, errors? }
    const body = await res.json().catch(() => null);
    throw new ApiError(res.status, body?.detail ?? `Erro ${res.status}`, body?.errors ?? {});
  }

  // 202/204 (ex.: newsletter, delete) vêm sem corpo
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// ===================== PÚBLICO =====================

export function getPosts(
  params: { page?: number; size?: number; category?: string; tag?: string; featured?: boolean } = {},
) {
  const qs = new URLSearchParams();
  qs.set("page", String(params.page ?? 0));
  qs.set("size", String(params.size ?? 10));
  if (params.category) qs.set("category", params.category);
  if (params.tag) qs.set("tag", params.tag);
  if (params.featured) qs.set("featured", "true");
  return request<Page<PostSummary>>(`/posts?${qs}`);
}

/** Retorna null se o post não existir ou não estiver publicado. */
export async function getPostBySlug(slug: string): Promise<Post | null> {
  try {
    return await request<Post>(`/posts/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getAdjacentPosts(slug: string): Promise<AdjacentPosts> {
  try {
    return await request<AdjacentPosts>(`/posts/${encodeURIComponent(slug)}/adjacent`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return { previous: null, next: null };
    throw e;
  }
}

export function getProfile() {
  return request<Profile>("/profile");
}

export function getAuthors() {
  return request<AuthorSummary[]>("/authors");
}

export async function subscribeNewsletter(email: string) {
  return request<void>("/newsletter/subscribe", {
    method: "POST",
    body: JSON.stringify({ email }),
    cache: "no-store",
    headers: await clientIpHeaders(),
  });
}

export function confirmNewsletter(token: string) {
  return request<void>("/newsletter/confirm", {
    method: "POST",
    body: JSON.stringify({ token }),
    cache: "no-store",
  });
}

export function unsubscribeNewsletter(token: string) {
  return request<void>("/newsletter/unsubscribe", {
    method: "POST",
    body: JSON.stringify({ token }),
    cache: "no-store",
  });
}

export function getCategories() {
  return request<Category[]>("/categories");
}

export function getTags() {
  return request<string[]>("/tags");
}

// ===================== AUTH =====================

export async function login(email: string, password: string) {
  return request<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    cache: "no-store",
    headers: await clientIpHeaders(),
  });
}

// ===================== ADMIN =====================
// Toda chamada admin envia o JWT da sessão. Sem sessão (ou token recusado) -> /login.

async function adminRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await requireToken();
  try {
    return await request<T>(path, {
      ...init,
      cache: "no-store",
      headers: { ...init?.headers, Authorization: `Bearer ${token}` },
    });
  } catch (e) {
    // Token recusado pelo backend (assinatura inválida, segredo trocado, usuário removido):
    // o proxy apaga o cookie ao ver ?sessao=invalida, senão /login e /admin ficariam se redirecionando
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) redirect("/login?sessao=invalida");
    throw e;
  }
}

export function adminListPosts() {
  return adminRequest<Post[]>("/admin/posts");
}

export async function adminGetPost(id: string): Promise<Post | null> {
  try {
    return await adminRequest<Post>(`/admin/posts/${encodeURIComponent(id)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function adminCreatePost(input: PostInput) {
  return adminRequest<Post>("/admin/posts", { method: "POST", body: JSON.stringify(input) });
}

export function adminUpdatePost(id: string, input: PostInput) {
  return adminRequest<Post>(`/admin/posts/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function adminDeletePost(id: string) {
  return adminRequest<void>(`/admin/posts/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function adminSetFeatured(id: string, featured: boolean) {
  return adminRequest<Post>(`/admin/posts/${encodeURIComponent(id)}/featured`, {
    method: "PATCH",
    body: JSON.stringify({ featured }),
  });
}

export function adminCheckSlug(slug: string, id?: string) {
  const qs = new URLSearchParams({ slug });
  if (id) qs.set("id", id);
  return adminRequest<SlugCheck>(`/admin/posts/slug-available?${qs}`);
}

export function adminListTags() {
  return adminRequest<string[]>("/admin/tags");
}

/** Envia uma imagem (campo "file") e devolve a URL pública: "/uploads/<uuid>.png". */
export function adminUploadImage(file: File) {
  const body = new FormData();
  body.set("file", file);
  return adminRequest<{ url: string }>("/admin/uploads", { method: "POST", body });
}

// ----- Categorias -----

export function adminListCategories() {
  return adminRequest<AdminCategory[]>("/admin/categories");
}

export function adminCreateCategory(name: string) {
  return adminRequest<AdminCategory>("/admin/categories", { method: "POST", body: JSON.stringify({ name }) });
}

export function adminUpdateCategory(id: string, name: string, slug?: string) {
  return adminRequest<AdminCategory>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ name, slug }),
  });
}

export function adminDeleteCategory(id: string) {
  return adminRequest<void>(`/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ----- Página Sobre -----

export function adminSaveProfile(profile: Profile) {
  return adminRequest<Profile>("/admin/profile", { method: "PUT", body: JSON.stringify(profile) });
}
