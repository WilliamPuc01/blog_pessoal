import ApiErrorMessage from "@/components/ApiErrorMessage";
import { getAuthors } from "@/lib/api";

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export default async function AuthorsSection() {
  let authors;
  try {
    authors = await getAuthors();
  } catch (e) {
    return <ApiErrorMessage error={e} />;
  }
  if (!authors.length) return <p className="text-sm text-muted">Nenhum autor com posts publicados ainda.</p>;

  return (
    <ul className="space-y-3">
      {authors.map((a) => (
        <li key={a.id} className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-text"
          >
            {initials(a.name)}
          </span>
          <div>
            <p className="font-medium leading-tight">{a.name}</p>
            <p className="text-xs text-muted">
              {a.postCount} {a.postCount === 1 ? "post publicado" : "posts publicados"}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
