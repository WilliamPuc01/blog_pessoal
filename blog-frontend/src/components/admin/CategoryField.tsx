"use client";

import { useState, useTransition } from "react";
import { createCategoryAction } from "@/app/admin/actions";
import type { AdminCategory } from "@/lib/types";
import { errorClass, inputClass, secondaryButton } from "./ui";

interface Props {
  categories: AdminCategory[];
  value: string; // slug ("" = sem categoria)
  onChange: (slug: string) => void;
  onCreated: (c: AdminCategory) => void;
}

const NEW = "__nova__";

/** Select de categorias + "Nova categoria…" criada ali mesmo. */
export default function CategoryField({ categories, value, onChange, onCreated }: Props) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const create = () => {
    if (!name.trim()) return;
    setError(null);
    startTransition(async () => {
      const res = await createCategoryAction(name.trim());
      if (res.category) {
        onCreated(res.category);
        onChange(res.category.slug);
        setCreating(false);
        setName("");
      } else setError(res.error ?? "Erro ao criar.");
    });
  };

  return (
    <div>
      <select
        id="category"
        value={creating ? NEW : value}
        onChange={(e) => {
          if (e.target.value === NEW) setCreating(true);
          else {
            setCreating(false);
            onChange(e.target.value);
          }
        }}
        className={inputClass}
      >
        <option value="">Sem categoria</option>
        {categories.map((c) => (
          <option key={c.id} value={c.slug}>
            {c.name}
          </option>
        ))}
        <option value={NEW}>+ Nova categoria…</option>
      </select>

      {creating && (
        <div className="mt-2 flex gap-2">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                create();
              } else if (e.key === "Escape") setCreating(false);
            }}
            placeholder="Nome da categoria"
            aria-label="Nome da nova categoria"
            className={inputClass}
          />
          <button type="button" onClick={create} disabled={pending || !name.trim()} className={secondaryButton}>
            {pending ? "Criando..." : "Criar"}
          </button>
          <button type="button" onClick={() => setCreating(false)} className="px-2 text-sm text-muted hover:text-foreground">
            Cancelar
          </button>
        </div>
      )}
      {error && <p className={errorClass}>{error}</p>}
    </div>
  );
}
