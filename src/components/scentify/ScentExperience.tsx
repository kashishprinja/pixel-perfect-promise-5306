import { noteExperience, scentCharacter, selectedExperiences } from "@/lib/note-experience";
import { noteById, type Tier } from "@/lib/catalog";
import type { Creation } from "@/lib/creation";

export function NoteStory({ noteId }: { noteId: string }) {
  const note = noteById(noteId);
  const experience = noteExperience(noteId);
  if (!note || !experience) return null;
  return (
    <div className="mt-4 grid overflow-hidden border border-border bg-card sm:grid-cols-[128px_1fr]">
      <img
        src={experience.image}
        alt={experience.imageAlt}
        className="h-36 w-full object-cover sm:h-full"
        loading="lazy"
      />
      <div className="p-5">
        <p className="eyebrow">{note.name} feels like</p>
        <p className="mt-2 font-display text-2xl italic leading-tight">{experience.scene}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{experience.association}</p>
      </div>
    </div>
  );
}

export function ScentMoodBoard({ creation }: { creation: Creation }) {
  const experiences = selectedExperiences(creation).slice(0, 3);
  if (!experiences.length) return null;
  return (
    <div className="mt-6">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="eyebrow">Your scent story</p>
        <span className="text-[0.65rem] text-muted-foreground">Inspired by your notes</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {experiences.map((experience) => (
          <figure key={experience.id} className="relative aspect-[4/5] overflow-hidden bg-secondary">
            <img src={experience.image} alt={experience.imageAlt} className="h-full w-full object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/85 to-transparent px-2 pb-2 pt-8 text-center font-display text-sm italic text-espresso-foreground">
              {noteById(experience.id)?.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function ScentCharacterMeters({ creation }: { creation: Creation }) {
  const character = scentCharacter(creation);
  const meters = [
    { label: "Freshness", value: character.freshness },
    { label: "Sweetness", value: character.sweetness },
    { label: "Warmth", value: character.warmth },
    { label: "Intensity", value: character.intensity },
  ];
  return (
    <div className="mt-6 border-t border-border pt-5">
      <p className="eyebrow">Scent character</p>
      <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
        {meters.map((meter) => (
          <div key={meter.label}>
            <div className="flex justify-between text-xs">
              <span>{meter.label}</span>
              <span className="tabular-nums text-muted-foreground">{meter.value}%</span>
            </div>
            <div
              className="mt-2 h-1 bg-secondary"
              role="meter"
              aria-label={meter.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={meter.value}
            >
              <div className="h-full bg-gold transition-all duration-500" style={{ width: `${meter.value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TierPyramid({ creation, onSelect }: { creation: Creation; onSelect?: (tier: Tier) => void }) {
  const tiers: { id: Tier; width: string }[] = [
    { id: "top", width: "w-[58%]" },
    { id: "heart", width: "w-[78%]" },
    { id: "base", width: "w-full" },
  ];
  return (
    <div className="flex flex-col items-center gap-1.5" aria-label="Interactive fragrance pyramid">
      {tiers.map(({ id, width }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect?.(id)}
          className={`${width} border border-border bg-card px-3 py-2 text-center transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold`}
        >
          <span className="block text-[0.58rem] uppercase tracking-[0.2em] text-muted-foreground">{id}</span>
          <span className="mt-0.5 block truncate font-display text-sm italic">
            {creation[id].map((noteId) => noteById(noteId)?.name).join(" · ") || `Choose ${id} notes`}
          </span>
        </button>
      ))}
    </div>
  );
}
