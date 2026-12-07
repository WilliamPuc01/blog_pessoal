"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { checkSlugAction, type PostFormState } from "@/app/admin/actions";
import { fromBrasiliaInput, toBrasiliaInput } from "@/lib/format";
import { slugify } from "@/lib/slug";
import type { AdminCategory, Post, PostStatus } from "@/lib/types";
import CategoryField from "./CategoryField";
import ImageUpload from "./ImageUpload";
import MarkdownEditor from "./MarkdownEditor";
import TagInput from "./TagInput";
import { errorClass, helpClass, inputClass, labelClass, primaryButton, sectionClass } from "./ui";

interface Props {
  action: (prev: PostFormState, formData: FormData) => Promise<PostFormState>;
  post?: Post;
  categories: AdminCategory[];
  allTags: string[];
  /** "Agora" vindo do servidor (ISO): padrão da data de publicação */
  now: string;
  submitLabel: string;
}

interface Draft {
  title: string;
  slug: string;
  slugEdited: boolean;
  summary: string;
  categorySlug: string;
  tags: string[];
  coverImage: string;
  content: string;
  featured: boolean;
  status: PostStatus;
  publishedAt: string; // "YYYY-MM-DDTHH:mm" (Brasília)
}

type SlugState = { state: "idle" | "checking" | "ok" | "taken" } & { normalized?: string };

const same = (a: Draft, b: Draft) => JSON.stringify(a) === JSON.stringify(b);

export default function PostForm({ action, post, categories: initialCategories, allTags, now, submitLabel }: Props) {
  const [state, formAction, submitting] = useActionState(action, {});
  const storageKey = `admin:post-draft:${post?.id ?? "novo"}`;

  // Congelado na montagem: um refresh da rota (ex.: ao criar categoria) não deve "resetar" o formulário
  const [initial] = useState<Draft>(() => ({
      title: post?.title ?? "",
      slug: post?.slug ?? "",
      slugEdited: !!post,
      summary: post?.summary ?? "",
      categorySlug: post?.category?.slug ?? "",
      tags: post?.tags ?? [],
      coverImage: post?.coverImage ?? "",
      content: post?.content ?? "",
      featured: post?.featured ?? false,
      status: post?.status ?? "DRAFT",
      publishedAt: toBrasiliaInput(post?.publishedAt ?? now),
  }));

  const [d, setD] = useState<Draft>(initial);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }));
  const [categories, setCategories] = useState(initialCategories);
  const [busy, setBusy] = useState(0); // uploads em andamento (capa + conteúdo)
  const [slug, setSlug] = useState<SlugState>({ state: "idle" });
  const [restorable, setRestorable] = useState<{ draft: Draft; savedAt: number } | null>(null);
  const submittedRef = useRef(false);
  const dirty = !same(d, initial);

  const markBusy = (b: boolean) => setBusy((n) => Math.max(0, n + (b ? 1 : -1)));

  // ---------- autosave no localStorage ----------
  useEffect(() => {
    // rascunho salvo de uma sessão anterior? (fora do render: localStorage só existe no navegador)
    const t = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (saved?.draft && !same({ ...initial, ...saved.draft }, initial)) setRestorable(saved);
      } catch {
        /* JSON inválido: ignora */
      }
    }, 0);
    return () => clearTimeout(t);
  }, [storageKey, initial]);

  useEffect(() => {
    if (restorable || submittedRef.current) return; // não sobrescreve antes de decidir restaurar
    const t = setTimeout(() => {
      try {
        if (dirty) localStorage.setItem(storageKey, JSON.stringify({ draft: d, savedAt: Date.now() }));
        else localStorage.removeItem(storageKey);
      } catch {
        /* storage cheio/bloqueado */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [d, dirty, restorable, storageKey]);

  // ---------- aviso ao sair com alterações não salvas ----------
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (submittedRef.current) return;
      e.preventDefault();
    };
    // links internos (o App Router não dispara beforeunload)
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || submittedRef.current || a.target === "_blank" || e.defaultPrevented) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      if (!window.confirm("Há alterações não salvas. Sair mesmo assim? (o rascunho fica salvo neste navegador)")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  // ---------- validação do slug (debounce) ----------
  const effectiveSlug = d.slug || slugify(d.title);
  useEffect(() => {
    if (!effectiveSlug) return;
    let alive = true;
    const t = setTimeout(async () => {
      if (!alive) return;
      setSlug({ state: "checking" });
      const res = await checkSlugAction(effectiveSlug, post?.id);
      if (!alive) return;
      setSlug(res ? { state: res.available ? "ok" : "taken", normalized: res.slug } : { state: "idle" });
    }, 450);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [effectiveSlug, post?.id]);

  const category = categories.find((c) => c.slug === d.categorySlug);
  const fe = (f: string) => state.fieldErrors?.[f] && <p className={errorClass}>{state.fieldErrors[f]}</p>;
  const blocked = busy > 0 || slug.state === "taken";

  return (
    <form
      action={formAction}
      onSubmit={() => {
        submittedRef.current = true;
        try {
          localStorage.removeItem(storageKey);
        } catch {}
      }}
      className="space-y-6"
    >
      {restorable && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-accent/40 bg-accent-soft p-3 text-sm">
          <span>
            Há um rascunho não salvo deste post de{" "}
            {new Date(restorable.savedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}.
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              className="rounded-md bg-accent px-3 py-1 font-medium text-on-accent hover:bg-accent-hover"
              onClick={() => {
                setD({ ...initial, ...restorable.draft });
                setRestorable(null);
              }}
            >
              Restaurar
            </button>
            <button
              type="button"
              className="rounded-md px-3 py-1 text-muted hover:text-foreground"
              onClick={() => {
                localStorage.removeItem(storageKey);
                setRestorable(null);
              }}
            >
              Descartar
            </button>
          </span>
        </div>
      )}

      {state.message && (
        <div role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-sm text-danger">
          {state.message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Coluna principal */}
        <div className="min-w-0 space-y-5">
          <div>
            <label htmlFor="title" className={labelClass}>
              Título *
            </label>
            <input
              id="title"
              name="title"
              value={d.title}
              onChange={(e) =>
                setD((p) => ({ ...p, title: e.target.value, slug: p.slugEdited ? p.slug : slugify(e.target.value) }))
              }
              required
              maxLength={200}
              className={`${inputClass} text-base font-semibold`}
            />
            {fe("title")}
          </div>

          <div>
            <label htmlFor="slug" className={labelClass}>
              Slug
            </label>
            <div className="flex items-center rounded-lg border border-border bg-card pl-3 text-sm focus-within:border-accent">
              <span className="text-muted">/posts/</span>
              <input
                id="slug"
                name="slug"
                value={d.slug}
                onChange={(e) => setD((p) => ({ ...p, slug: e.target.value, slugEdited: true }))}
                onBlur={() => d.slug && set("slug", slugify(d.slug))}
                placeholder="gerado-a-partir-do-titulo"
                className="w-full bg-transparent py-2 pr-3 outline-none"
              />
            </div>
            <p className={slug.state === "taken" ? errorClass : helpClass} aria-live="polite">
              {slug.state === "checking" && "Verificando..."}
              {slug.state === "ok" && `✓ Disponível: /posts/${slug.normalized}`}
              {slug.state === "taken" && `Já existe um post com o slug "${slug.normalized}". Escolha outro.`}
              {slug.state === "idle" && "Gerado do título; pode editar."}
            </p>
            {fe("slug")}
          </div>

          <div>
            <label htmlFor="summary" className={labelClass}>
              Resumo (TL;DR)
            </label>
            <textarea
              id="summary"
              name="summary"
              value={d.summary}
              onChange={(e) => set("summary", e.target.value)}
              rows={3}
              maxLength={500}
              className={inputClass}
            />
            <p className={helpClass}>Aparece na caixa “Resumo” do post e nos cards. {d.summary.length}/500</p>
            {fe("summary")}
          </div>

          <div>
            <label htmlFor="content" className={labelClass}>
              Conteúdo *
            </label>
            <MarkdownEditor
              id="content"
              name="content"
              value={d.content}
              onChange={(v) => set("content", v)}
              withOutline
              onBusyChange={markBusy}
            />
            {fe("content")}
          </div>
        </div>

        {/* Coluna lateral: publicação e metadados */}
        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className={`${sectionClass} space-y-4`}>
            <div>
              <span className={labelClass}>Status</span>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-surface p-1 text-sm" role="radiogroup">
                {(["DRAFT", "PUBLISHED"] as const).map((s) => (
                  <label
                    key={s}
                    className={`cursor-pointer rounded-md py-1.5 text-center has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 ${
                      d.status === s ? "bg-accent text-on-accent" : "text-muted hover:text-foreground"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={s}
                      checked={d.status === s}
                      onChange={() => set("status", s)}
                      className="sr-only"
                    />
                    {s === "DRAFT" ? "Rascunho" : "Publicado"}
                  </label>
                ))}
              </div>
              <p className={helpClass}>Rascunhos não aparecem no site.</p>
            </div>

            <div>
              <label htmlFor="publishedAtLocal" className={labelClass}>
                Data de publicação
              </label>
              <div className="flex gap-2">
                <input
                  id="publishedAtLocal"
                  type="datetime-local"
                  value={d.publishedAt}
                  onChange={(e) => set("publishedAt", e.target.value)}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => set("publishedAt", toBrasiliaInput(new Date().toISOString()))}
                  className="shrink-0 rounded-lg px-2 text-xs text-muted hover:text-accent-text"
                >
                  Agora
                </button>
              </div>
              <input type="hidden" name="publishedAt" value={fromBrasiliaInput(d.publishedAt) ?? ""} />
              <p className={helpClass}>Horário de Brasília. Define a ordem e o anterior/próximo.</p>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="featured"
                checked={d.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-accent"
              />
              Destacar na página inicial
            </label>

            <button type="submit" disabled={submitting || blocked} className={`${primaryButton} w-full justify-center`}>
              {submitting ? "Salvando..." : busy > 0 ? "Aguardando upload..." : submitLabel}
            </button>
            {post?.status === "PUBLISHED" && (
              <Link href={`/posts/${post.slug}`} target="_blank" className="block text-center text-xs text-muted hover:text-accent-text">
                Ver no site ↗
              </Link>
            )}
          </section>

          <section className={`${sectionClass} space-y-4`}>
            <div>
              <label htmlFor="category" className={labelClass}>
                Categoria
              </label>
              <CategoryField
                categories={categories}
                value={d.categorySlug}
                onChange={(s) => set("categorySlug", s)}
                onCreated={(c) => setCategories((cs) => [...cs, c].sort((a, b) => a.name.localeCompare(b.name)))}
              />
              <input type="hidden" name="categorySlug" value={category?.slug ?? ""} />
              <input type="hidden" name="categoryName" value={category?.name ?? ""} />
            </div>

            <div>
              <span className={labelClass}>Tags</span>
              <TagInput value={d.tags} onChange={(t) => set("tags", t)} suggestions={allTags} />
              <input type="hidden" name="tags" value={d.tags.join(",")} />
              {fe("tags")}
            </div>
          </section>

          <section className={sectionClass}>
            <span className={labelClass}>Imagem de capa</span>
            <ImageUpload value={d.coverImage} onChange={(url) => set("coverImage", url)} onBusyChange={markBusy} />
            <input type="hidden" name="coverImage" value={d.coverImage} />
            {fe("coverImage")}
          </section>
        </div>
      </div>
    </form>
  );
}
