"use client";

import { useId, useState } from "react";
import { LuX } from "react-icons/lu";

interface Props {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
}

const normalize = (t: string) => t.trim().replace(/^#/, "").toLowerCase().replace(/\s+/g, "-");

/** Tags como chips: Enter ou vírgula adiciona, Backspace remove a última; autocomplete das existentes. */
export default function TagInput({ value, onChange, suggestions }: Props) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const listId = useId();

  const q = normalize(text);
  const options = suggestions.filter((s) => !value.includes(s) && (!q || s.includes(q))).slice(0, 8);

  const add = (raw: string) => {
    const t = normalize(raw);
    if (t && !value.includes(t)) onChange([...value, t]);
    setText("");
    setHi(0);
  };

  return (
    <div className="relative">
      <div className="flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 focus-within:border-accent">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded-full bg-accent-soft py-0.5 pl-2.5 pr-1 text-xs font-medium text-accent-text">
            #{t}
            <button
              type="button"
              onClick={() => onChange(value.filter((x) => x !== t))}
              aria-label={`Remover tag ${t}`}
              className="rounded-full p-0.5 hover:bg-accent hover:text-on-accent"
            >
              <LuX aria-hidden className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) add(v.slice(0, -1));
            else {
              setText(v);
              setOpen(true);
              setHi(0);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(open && options[hi] && q !== options[hi] && text ? options[hi] : text);
            } else if (e.key === "Backspace" && !text && value.length) {
              onChange(value.slice(0, -1));
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setHi((h) => Math.min(h + 1, options.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHi((h) => Math.max(h - 1, 0));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            if (text) add(text);
          }}
          placeholder={value.length ? "" : "spring, mongodb..."}
          aria-label="Adicionar tag"
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={listId}
          className="min-w-24 flex-1 bg-transparent px-1 py-0.5 text-sm outline-none"
        />
      </div>
      {open && options.length > 0 && (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-border bg-card py-1 text-sm card-shadow">
          {options.map((o, i) => (
            <li
              key={o}
              role="option"
              aria-selected={i === hi}
              // mousedown: antes do blur do input
              onMouseDown={(e) => {
                e.preventDefault();
                add(o);
              }}
              onMouseEnter={() => setHi(i)}
              className={`cursor-pointer px-3 py-1.5 ${i === hi ? "bg-accent-soft text-accent-text" : ""}`}
            >
              #{o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
