import { Link } from "wouter";
import type { Animal } from "@shared/schema";
import { ChevronRight } from "lucide-react";

const SPECIES_EMOJI: Record<string, string> = {
  Pig: "🐷",
  Sheep: "🐑",
  Goat: "🐐",
};

function speciesBadgeClass(species: string) {
  const s = species.toLowerCase();
  if (s === "pig") return "badge-pig";
  if (s === "sheep") return "badge-sheep";
  if (s === "goat") return "badge-goat";
  return "bg-muted text-muted-foreground border-border";
}

function statusBadgeClass(status: string) {
  const s = status.toLowerCase();
  if (s === "active") return "badge-active";
  if (s === "departed") return "badge-departed";
  if (s === "lost") return "badge-lost";
  return "bg-muted text-muted-foreground border-border";
}

export default function AnimalCard({ animal }: { animal: Animal }) {
  const emoji = SPECIES_EMOJI[animal.species] ?? "🐾";

  return (
    <Link href={`/animals/${animal.id}`} data-testid={`card-animal-${animal.id}`}>
      <div className="group bg-card border rounded-xl p-3.5 flex items-start gap-3 hover:border-primary/40 hover:shadow-sm transition-all cursor-pointer active:scale-[0.98]">
        {/* Photo or emoji placeholder */}
        <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-muted flex items-center justify-center text-2xl">
          {animal.imageUrl ? (
            <img
              src={animal.imageUrl}
              alt={animal.name || animal.species}
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{emoji}</span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-sm leading-tight truncate">
                {animal.name || <span className="text-muted-foreground italic">Unnamed</span>}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {animal.breed ? `${animal.species} · ${animal.breed}` : animal.species}
              </p>
            </div>
            <ChevronRight size={16} className="text-muted-foreground flex-shrink-0 mt-0.5 group-hover:text-primary transition-colors" />
          </div>

          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full border font-medium ${speciesBadgeClass(animal.species)}`}>
              {animal.species}
            </span>
            <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full border font-medium ${statusBadgeClass(animal.status)}`}>
              {animal.status}
            </span>
            {animal.sex && (
              <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-full border bg-muted text-muted-foreground border-border">
                {animal.sex}
              </span>
            )}
          </div>

          {(animal.tagNumber || animal.currentLocation) && (
            <div className="flex gap-3 mt-1.5 text-xs text-muted-foreground">
              {animal.tagNumber && <span>🏷 {animal.tagNumber}</span>}
              {animal.currentLocation && <span>📍 {animal.currentLocation}</span>}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
