import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function todayIso(): string {
  return new Date().toISOString().split("T")[0];
}

export function speciesBadgeClass(species: string) {
  const s = species.toLowerCase();
  if (s === "pig") return "badge-pig";
  if (s === "sheep") return "badge-sheep";
  if (s === "goat") return "badge-goat";
  return "bg-muted text-muted-foreground border-border";
}

export function statusBadgeClass(status: string) {
  const s = status.toLowerCase();
  if (s === "active") return "badge-active";
  if (s === "departed") return "badge-departed";
  if (s === "deceased") return "badge-deceased";
  if (s === "lost") return "badge-lost";
  return "bg-muted text-muted-foreground border-border";
}

export const SPECIES_EMOJI: Record<string, string> = {
  Pig: "🐷", Sheep: "🐑", Goat: "🐐",
};
