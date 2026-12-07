// Espelha os DTOs do backend (blog-backend/.../dto)

export type PostStatus = "DRAFT" | "PUBLISHED";

export interface Author {
  id: string;
  name: string;
}

export interface Category {
  name: string;
  slug: string;
}

/** PostSummaryDTO: item da listagem pública */
export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  coverImage: string | null;
  featured: boolean;
  author: Author | null;
  category: Category | null;
  tags: string[];
  publishedAt: string | null;
}

/** PostResponseDTO: detalhe do post */
export interface Post extends PostSummary {
  content: string;
  status: PostStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

/** AuthorSummaryDTO: autor na área pública */
export interface AuthorSummary extends Author {
  postCount: number;
}

/** PageResponseDTO */
export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

/** PostRequestDTO: corpo de criação/edição */
export interface PostInput {
  title: string;
  slug?: string;
  summary?: string;
  content: string;
  coverImage?: string;
  status: PostStatus;
  featured: boolean;
  categoryName?: string;
  categorySlug?: string;
  tags: string[];
  /** ISO 8601; vazio -> "agora" ao publicar */
  publishedAt?: string;
}

/** AdjacentPostsDTO: navegação no final do post */
export interface AdjacentLink {
  slug: string;
  title: string;
}
export interface AdjacentPosts {
  previous: AdjacentLink | null;
  next: AdjacentLink | null;
}

/** CategoryAdminDTO */
export interface AdminCategory extends Category {
  id: string;
  postCount: number;
}

/** SlugCheckDTO */
export interface SlugCheck {
  slug: string;
  available: boolean;
}

/** ProfileDTO: página Sobre (ícones são chaves de lib/icons.ts) */
export interface ProfileLinkData {
  label: string;
  url: string;
  icon: string | null;
}
export interface StackItemData {
  name: string;
  icon: string | null;
}
export interface StackGroupData {
  category: string;
  items: StackItemData[];
}
export interface Profile {
  name: string;
  initials: string | null;
  title: string | null;
  location: string | null;
  photoUrl: string | null;
  bio: string | null;
  links: ProfileLinkData[];
  stacks: StackGroupData[];
}

/** LoginResponseDTO */
export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: Author;
}
