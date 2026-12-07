"use client";

import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { LuExternalLink, LuPencil, LuSearch, LuTrash2 } from "react-icons/lu";
import { deletePostAction, toggleFeaturedAction } from "@/app/admin/actions";
import { formatDate } from "@/lib/format";
import type { AdminCategory, Post } from "@/lib/types";
import ConfirmDialog from "./ConfirmDialog";
import { inputClass } from "./ui";

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function AdminPostsTable({ posts, categories }: { posts: Post[]; categories: AdminCategory[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | "PUBLISHED" | "DRAFT">("");
  const [cat, setCat] = useState("");
  const [toDelete, setToDelete] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const [, startToggle] = useTransition();

  const [optimistic, setFeatured] = useOptimistic(posts, (list: Post[], u: { id: string; featured: boolean }) =>
    list.map((p) => (p.id === u.id ? { ...p, featured: u.featured } : p)),
  );

  const filtered = useMemo(() => {
    const term = fold(q.trim());
    return optimistic.filter(
      (p) =>
        (!term || fold(p.title).includes(term)) &&
        (!status || p.status === status) &&
        (!cat || (cat === "__none" ? !p.category : p.category?.slug === cat)),
    );
  }, [optimistic, q, status, cat]);

  const toggle = (p: Post) => {
    setRowError(null);
    startToggle(async () => {
      setFeatured({ id: p.id, featured: !p.featured });
      const res = await toggleFeaturedAction(p.id, !p.featured);
      if (res.error) setRowError(res.error);
    });
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <div className="relative min-w-56 flex-1">
          <LuSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por título"
            aria-label="Buscar por título"
            className={`${inputClass} pl-9`}
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Filtrar por status" className={`${inputClass} sm:w-auto!`}>
          <option value="">Todos os status</option>
          <option value="PUBLISHED">Publicados</option>
          <option value="DRAFT">Rascunhos</option>
        </select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filtrar por categoria" className={`${inputClass} sm:w-auto!`}>
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
          <option value="__none">Sem categoria</option>
        </select>
      </div>

      {rowError && <p className="mb-3 text-sm text-danger">{rowError}</p>}

      <div className="overflow-x-auto rounded-xl border border-border bg-card card-shadow">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Título</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Destaque</th>
              <th className="px-4 py-3 font-medium">Categoria</th>
              <th className="px-4 py-3 font-medium">Data</th>
              <th className="px-4 py-3 font-medium">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-divider last:border-0 hover:bg-accent-soft/40">
                <td className="max-w-80 px-4 py-3">
                  <Link href={`/admin/posts/${p.id}/edit`} className="font-medium hover:text-accent-text">
                    {p.title}
                  </Link>
                  <div className="truncate text-xs text-muted">/{p.slug}</div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${
                      p.status === "PUBLISHED" ? "bg-accent-soft text-accent-text" : "border border-border text-muted"
                    }`}
                  >
                    {p.status === "PUBLISHED" ? "Publicado" : "Rascunho"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.featured}
                    aria-label={`Destacar "${p.title}" na página inicial`}
                    onClick={() => toggle(p)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${p.featured ? "bg-accent" : "bg-muted/35"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-on-accent shadow transition-transform ${p.featured ? "translate-x-[18px]" : "translate-x-0.5"}`}
                    />
                  </button>
                </td>
                <td className="px-4 py-3 text-muted">{p.category?.name ?? "—"}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(p.publishedAt ?? p.createdAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/admin/posts/${p.id}/edit`} title="Editar" aria-label={`Editar "${p.title}"`} className="rounded-md p-2 text-muted hover:bg-accent-soft hover:text-accent-text">
                      <LuPencil aria-hidden className="h-4 w-4" />
                    </Link>
                    {p.status === "PUBLISHED" ? (
                      <Link href={`/posts/${p.slug}`} target="_blank" title="Ver no site" aria-label={`Ver "${p.title}" no site`} className="rounded-md p-2 text-muted hover:bg-accent-soft hover:text-accent-text">
                        <LuExternalLink aria-hidden className="h-4 w-4" />
                      </Link>
                    ) : (
                      <span className="w-8" />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setToDelete(p);
                      }}
                      title="Excluir"
                      aria-label={`Excluir "${p.title}"`}
                      className="rounded-md p-2 text-muted hover:bg-danger-soft hover:text-danger"
                    >
                      <LuTrash2 aria-hidden className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  {posts.length ? "Nenhum post com esses filtros." : "Nenhum post ainda. Crie o primeiro!"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted">
        {filtered.length} de {posts.length} posts
      </p>

      <ConfirmDialog
        open={!!toDelete}
        title="Excluir post?"
        message={
          <>
            “{toDelete?.title}” será excluído permanentemente. Essa ação não pode ser desfeita.
          </>
        }
        confirmLabel="Excluir"
        pending={deleting}
        error={error}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          startDelete(async () => {
            const res = await deletePostAction(toDelete.id);
            if (res.error) setError(res.error);
            else setToDelete(null);
          })
        }
      />
    </>
  );
}
