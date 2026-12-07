"use client";

import IconByKey from "@/components/IconByKey";
import type { IconOption } from "@/lib/icons";

interface Props {
  value: string | null;
  onChange: (key: string | null) => void;
  options: IconOption[];
  label: string;
}

/** Select de ícone (as chaves de lib/icons.ts) com prévia ao lado. */
export default function IconSelect({ value, onChange, options, label }: Props) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-accent-text">
        <IconByKey name={value} className="h-4 w-4" />
      </span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        aria-label={label}
        className="w-full rounded-lg border border-border bg-card px-2 py-2 text-sm outline-none focus:border-accent"
      >
        <option value="">Genérico</option>
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
