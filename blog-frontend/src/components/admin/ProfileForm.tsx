"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { LuArrowDown, LuArrowUp, LuPlus, LuTrash2 } from "react-icons/lu";
import { saveProfileAction } from "@/app/admin/actions";
import { LINK_ICONS, STACK_ICONS } from "@/lib/icons";
import type { Profile, StackGroupData } from "@/lib/types";
import IconSelect from "./IconSelect";
import ImageUpload from "./ImageUpload";
import MarkdownEditor from "./MarkdownEditor";
import { helpClass, inputClass, labelClass, primaryButton, secondaryButton, sectionClass } from "./ui";

/** Move o item i uma posição (dir -1 sobe, +1 desce). */
function move<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

const iconBtn = "rounded-md p-1.5 text-muted hover:bg-accent-soft hover:text-accent-text disabled:opacity-30";
const dangerBtn = "rounded-md p-1.5 text-muted hover:bg-danger-soft hover:text-danger";

export default function ProfileForm({ initial }: { initial: Profile }) {
  const [state, formAction, saving] = useActionState(saveProfileAction, {});
  const [p, setP] = useState<Profile>(initial);
  const [busy, setBusy] = useState(0);
  const [savedVersion, setSavedVersion] = useState<Profile | null>(null);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const markBusy = (b: boolean) => setBusy((n) => Math.max(0, n + (b ? 1 : -1)));

  const setGroup = (gi: number, g: StackGroupData) => set("stacks", p.stacks.map((x, i) => (i === gi ? g : x)));
  const errors = Object.entries(state.fieldErrors ?? {});
  const showSaved = state.ok && savedVersion === p;

  return (
    <form action={formAction} onSubmit={() => setSavedVersion(p)} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <input type="hidden" name="profile" value={JSON.stringify(p)} />

      <div className="min-w-0 space-y-6">
        {(state.message || errors.length > 0) && (
          <div role="alert" className="rounded-lg border border-danger-border bg-danger-soft p-3 text-sm text-danger">
            {state.message}
            {errors.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {errors.map(([k, v]) => (
                  <li key={k}>
                    {k}: {v}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <section className={`${sectionClass} grid gap-4 sm:grid-cols-2`}>
          <div>
            <label htmlFor="p-name" className={labelClass}>Nome *</label>
            <input id="p-name" value={p.name} onChange={(e) => set("name", e.target.value)} required maxLength={80} className={inputClass} />
          </div>
          <div>
            <label htmlFor="p-initials" className={labelClass}>Iniciais</label>
            <input id="p-initials" value={p.initials ?? ""} onChange={(e) => set("initials", e.target.value)} maxLength={3} className={inputClass} />
            <p className={helpClass}>Aparecem no lugar da foto, se não houver.</p>
          </div>
          <div>
            <label htmlFor="p-title" className={labelClass}>Título</label>
            <input id="p-title" value={p.title ?? ""} onChange={(e) => set("title", e.target.value)} maxLength={120} className={inputClass} />
          </div>
          <div>
            <label htmlFor="p-location" className={labelClass}>Localização</label>
            <input id="p-location" value={p.location ?? ""} onChange={(e) => set("location", e.target.value)} maxLength={80} className={inputClass} />
          </div>
        </section>

        <section className={sectionClass}>
          <label htmlFor="p-bio" className={labelClass}>Bio (Markdown)</label>
          <MarkdownEditor id="p-bio" name="bio" value={p.bio ?? ""} onChange={(v) => set("bio", v)} minHeight={240} onBusyChange={markBusy} />
        </section>

        <section className={sectionClass}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Stacks</h2>
            <button type="button" className={secondaryButton} onClick={() => set("stacks", [...p.stacks, { category: "", items: [] }])}>
              <LuPlus aria-hidden className="h-4 w-4" /> Categoria
            </button>
          </div>
          <div className="space-y-4">
            {p.stacks.map((g, gi) => (
              <div key={gi} className="rounded-lg border border-border p-3">
                <div className="mb-3 flex items-center gap-2">
                  <input
                    value={g.category}
                    onChange={(e) => setGroup(gi, { ...g, category: e.target.value })}
                    placeholder="Ex.: Backend"
                    aria-label="Nome da categoria de stack"
                    required
                    maxLength={40}
                    className={`${inputClass} font-medium`}
                  />
                  <button type="button" className={iconBtn} disabled={gi === 0} onClick={() => set("stacks", move(p.stacks, gi, -1))} aria-label="Subir categoria"><LuArrowUp aria-hidden className="h-4 w-4" /></button>
                  <button type="button" className={iconBtn} disabled={gi === p.stacks.length - 1} onClick={() => set("stacks", move(p.stacks, gi, 1))} aria-label="Descer categoria"><LuArrowDown aria-hidden className="h-4 w-4" /></button>
                  <button type="button" className={dangerBtn} onClick={() => set("stacks", p.stacks.filter((_, i) => i !== gi))} aria-label={`Remover categoria ${g.category}`}><LuTrash2 aria-hidden className="h-4 w-4" /></button>
                </div>
                <ul className="space-y-2">
                  {g.items.map((it, ii) => (
                    <li key={ii} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2">
                      <input
                        value={it.name}
                        onChange={(e) => setGroup(gi, { ...g, items: g.items.map((x, i) => (i === ii ? { ...x, name: e.target.value } : x)) })}
                        placeholder="Tecnologia"
                        aria-label="Nome da tecnologia"
                        required
                        maxLength={40}
                        className={inputClass}
                      />
                      <IconSelect
                        value={it.icon}
                        onChange={(icon) => setGroup(gi, { ...g, items: g.items.map((x, i) => (i === ii ? { ...x, icon } : x)) })}
                        options={STACK_ICONS}
                        label={`Ícone de ${it.name || "tecnologia"}`}
                      />
                      <span className="flex">
                        <button type="button" className={iconBtn} disabled={ii === 0} onClick={() => setGroup(gi, { ...g, items: move(g.items, ii, -1) })} aria-label="Subir"><LuArrowUp aria-hidden className="h-4 w-4" /></button>
                        <button type="button" className={dangerBtn} onClick={() => setGroup(gi, { ...g, items: g.items.filter((_, i) => i !== ii) })} aria-label={`Remover ${it.name}`}><LuTrash2 aria-hidden className="h-4 w-4" /></button>
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => setGroup(gi, { ...g, items: [...g.items, { name: "", icon: null }] })}
                  className="mt-2 inline-flex items-center gap-1 text-sm text-accent-text hover:underline"
                >
                  <LuPlus aria-hidden className="h-4 w-4" /> Tecnologia
                </button>
              </div>
            ))}
            {!p.stacks.length && <p className="text-sm text-muted">Nenhuma stack. Adicione uma categoria.</p>}
          </div>
        </section>
      </div>

      <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <section className={`${sectionClass} space-y-3`}>
          <button type="submit" disabled={saving || busy > 0} className={`${primaryButton} w-full justify-center`}>
            {saving ? "Salvando..." : busy > 0 ? "Aguardando upload..." : "Salvar página Sobre"}
          </button>
          <p className="text-center text-xs text-muted" aria-live="polite">
            {showSaved ? "✓ Salvo. " : ""}
            <Link href="/about" target="_blank" className="hover:text-accent-text">
              Ver /about ↗
            </Link>
          </p>
        </section>

        <section className={sectionClass}>
          <span className={labelClass}>Foto</span>
          <ImageUpload value={p.photoUrl ?? ""} onChange={(url) => set("photoUrl", url || null)} shape="square" onBusyChange={markBusy} />
        </section>

        <section className={sectionClass}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Links</h2>
            <button type="button" className={iconBtn} onClick={() => set("links", [...p.links, { label: "", url: "https://", icon: null }])} aria-label="Adicionar link">
              <LuPlus aria-hidden className="h-4 w-4" />
            </button>
          </div>
          <ul className="space-y-4">
            {p.links.map((l, i) => {
              const upd = (patch: Partial<typeof l>) => set("links", p.links.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <li key={i} className="space-y-2 border-b border-divider pb-4 last:border-0 last:pb-0">
                  <div className="flex gap-1">
                    <input value={l.label} onChange={(e) => upd({ label: e.target.value })} placeholder="Rótulo" aria-label="Rótulo do link" required maxLength={40} className={inputClass} />
                    <button type="button" className={iconBtn} disabled={i === 0} onClick={() => set("links", move(p.links, i, -1))} aria-label="Subir link"><LuArrowUp aria-hidden className="h-4 w-4" /></button>
                    <button type="button" className={dangerBtn} onClick={() => set("links", p.links.filter((_, j) => j !== i))} aria-label={`Remover link ${l.label}`}><LuTrash2 aria-hidden className="h-4 w-4" /></button>
                  </div>
                  <input value={l.url} onChange={(e) => upd({ url: e.target.value })} placeholder="https://... ou mailto:..." aria-label="URL do link" required className={inputClass} />
                  <IconSelect value={l.icon} onChange={(icon) => upd({ icon })} options={LINK_ICONS} label={`Ícone de ${l.label || "link"}`} />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </form>
  );
}
