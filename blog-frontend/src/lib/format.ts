// Fuso fixo: servidor e navegador formatam igual (evita post de 23h cair em outro dia/mês)
const TZ = "America/Sao_Paulo";

function toDate(value: string | number | null | undefined): Date | null {
  if (value == null) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "05 de dez. de 2026" */
export function formatDate(value: string | number | null | undefined): string {
  const d = toDate(value);
  return d ? d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: TZ }) : "";
}

/** "05 dez" (lista agrupada por mês) */
export function formatDayMonth(value: string | number | null | undefined): string {
  const d = toDate(value);
  if (!d) return "";
  const day = d.toLocaleDateString("pt-BR", { day: "2-digit", timeZone: TZ });
  const month = d.toLocaleDateString("pt-BR", { month: "short", timeZone: TZ }).replace(".", "");
  return `${day} ${month}`;
}

/** Chave e rótulo do mês: { key: "2026-12", label: "Dezembro 2026" } */
export function monthOf(value: string | number | null | undefined): { key: string; label: string } {
  const d = toDate(value);
  if (!d) return { key: "sem-data", label: "Sem data" };
  const parts = new Intl.DateTimeFormat("pt-BR", { year: "numeric", month: "2-digit", timeZone: TZ }).formatToParts(d);
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const name = d.toLocaleDateString("pt-BR", { month: "long", timeZone: TZ });
  return { key: `${year}-${month}`, label: `${name} ${year}` };
}

/** "28 de dezembro de 2026" */
export function formatLongDate(value: string | number | null | undefined): string {
  const d = toDate(value);
  return d ? d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: TZ }) : "";
}

/**
 * Data/hora para <input type="datetime-local"> no horário de Brasília ("2026-12-28T14:30").
 * Brasília não tem horário de verão desde 2019, então o offset é sempre -03:00.
 */
export function toBrasiliaInput(value: string | null | undefined): string {
  const d = toDate(value);
  if (!d) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Inverso de toBrasiliaInput: "2026-12-28T14:30" -> ISO em UTC. Vazio/inválido -> undefined. */
export function fromBrasiliaInput(local: string): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return undefined;
  const d = new Date(`${local}:00-03:00`);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

/** Iniciais exibidas no lugar da foto: as cadastradas no admin ou as 2 primeiras do nome. */
export function profileInitials(profile: { name: string; initials: string | null }): string {
  return (
    profile.initials ||
    profile.name
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  );
}
