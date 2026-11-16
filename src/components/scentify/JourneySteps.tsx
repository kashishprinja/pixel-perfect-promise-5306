import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const STEPS = [
  { to: "/discover", label: "Discover" },
  { to: "/quiz", label: "Quiz" },
  { to: "/studio", label: "Studio" },
  { to: "/preview", label: "Preview" },
  { to: "/cart", label: "Cart" },
  { to: "/checkout", label: "Checkout" },
] as const;

export function JourneySteps({ current }: { current: (typeof STEPS)[number]["to"] }) {
  const idx = STEPS.findIndex((s) => s.to === current);
  return (
    <ol className="flex items-center gap-2 overflow-x-auto pb-1 text-[0.62rem] uppercase tracking-[0.2em] md:gap-3">
      {STEPS.map((s, i) => (
        <li key={s.to} className="flex shrink-0 items-center gap-2 md:gap-3">
          <Link
            to={s.to}
            className={cn(
              "transition-colors",
              i === idx ? "text-foreground" : i < idx ? "text-gold" : "text-muted-foreground/60 hover:text-muted-foreground",
            )}
          >
            <span className="mr-1 font-display text-sm normal-case tracking-normal">{String(i + 1).padStart(2, "0")}</span>
            {s.label}
          </Link>
          {i < STEPS.length - 1 && <span className="h-px w-4 bg-border md:w-8" />}
        </li>
      ))}
    </ol>
  );
}
