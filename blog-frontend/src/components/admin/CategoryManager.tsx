"use client";

import { useState, useTransition } from "react";
import { LuPencil, LuTrash2 } from "react-icons/lu";
import { createCategoryAction, deleteCategoryAction, renameCategoryAction } from "@/app/admin/actions";
import type { AdminCategory } from "@/lib/types";
import ConfirmDialog from "./ConfirmDialog";
import { errorClass, inputClass, primaryButton, secondaryButton } from "./ui";

export default function CategoryManager({ initial }: { initial: AdminCategory[] }) {
  const [list, setList] = useState(initial);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [toDelete, setToDelete] = useState<AdminCategory | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const sorted = (l: AdminCategory[]) => [...l].sort((a, b) => a.name.localeCompare(b.name));

  const create = () =>
    name.trim() &&
    start(async () => {
      setError(null);
      const res = await createCategoryAction(name.trim());
      if (res.category) {
        setList((l) => sorted([...l, res.category!]));
        setName("");
      } else setError(res.error ?? "Erro ao criar.");
    });

  const rename = () =>
    editing &&
    start(async () => {
      setError(null);
      // slug acompanha o novo nome
      const res = await renameCategoryAction(editing.id, editing.name.trim());
      if (res.category) {
        setList((l) => sorted(l.map((c) => (c.id === editing.id ? res.category! : c))));
        setEditing(null);
      } else setError(res.error ?? "Erro ao renomear.");
    });

  return (
    <div className="max-w-2xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
        className="mb-6 flex gap-2"
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nova categoria" aria-label="Nome da nova categoria" maxLength={60} className={inputClass} />
        <button type="submit" disabled={pending || !name.trim()} className={`${primaryButton} shrink-0`}>
          Adicionar
        </button>
      </form>
      {error && <p className={`${errorClass} -mt-4 mb-4`}>{error}</p>}

      <ul className="divide-y divide-divider rounded-xl border border-border bg-card card-shadow">
        {list.map((c) => (
          <li key={c.id} className="flex items-center gap-3 px-4 py-3">
            {editing?.id === c.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  rename();
                }}
                className="flex flex-1 gap-2"
              >
                <input
                  autoFocus
                  value={editing.name}
                  onChange={(e) => setEditing({ id: c.id, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                  aria-label="Novo nome"
                  maxLength={60}
                  className={inputClass}
                />
                <button type="submit" disabled={pending || !editing.name.trim()} className={secondaryButton}>
                  Salvar
                </button>
                <button type="button" onClick={() => setEditing(null)} className="px-2 text-sm text-muted hover:text-foreground">
                  Cancelar
                </button>
              </form>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-xs text-muted">
                    /{c.slug} · {c.postCount} {c.postCount === 1 ? "post" : "posts"}
                  </p>
                </div>
                <button type="button" onClick={() => setEditing({ id: c.id, name: c.name })} aria-label={`Renomear ${c.name}`} title="Renomear" className="rounded-md p-2 text-muted hover:bg-accent-soft hover:text-accent-text">
                  <LuPencil aria-hidden className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDialogError(null);
                    setToDelete(c);
                  }}
                  disabled={c.postCount > 0}
                  aria-label={`Excluir ${c.name}`}
                  title={c.postCount > 0 ? "Em uso: mova os posts para outra categoria antes de excluir" : "Excluir"}
                  className="rounded-md p-2 text-muted hover:bg-danger-soft hover:text-danger disabled:pointer-events-none disabled:opacity-35"
                >
                  <LuTrash2 aria-hidden className="h-4 w-4" />
                </button>
              </>
            )}
          </li>
        ))}
        {!list.length && <li className="px-4 py-8 text-center text-sm text-muted">Nenhuma categoria ainda.</li>}
      </ul>
      <p className="mt-3 text-xs text-muted">
        Renomear atualiza todos os posts da categoria. Só é possível excluir categorias sem posts (inclusive rascunhos).
      </p>

      <ConfirmDialog
        open={!!toDelete}
        title="Excluir categoria?"
        message={<>A categoria “{toDelete?.name}” será excluída.</>}
        confirmLabel="Excluir"
        pending={pending}
        error={dialogError}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          start(async () => {
            const res = await deleteCategoryAction(toDelete.id);
            if (res.error) setDialogError(res.error);
            else {
              setList((l) => l.filter((c) => c.id !== toDelete.id));
              setToDelete(null);
            }
          })
        }
      />
    </div>
  );
}
