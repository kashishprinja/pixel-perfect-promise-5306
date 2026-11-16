import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function OptionCard({
  selected,
  onClick,
  title,
  subtitle,
  meta,
  children,
  disabled,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  children?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "group relative flex w-full flex-col items-start gap-1 border bg-card p-4 text-left transition-all duration-300",
        selected
          ? "border-gold shadow-soft ring-1 ring-gold/40"
          : "border-border hover:border-gold-soft hover:-translate-y-0.5",
        disabled && "cursor-not-allowed opacity-40 hover:translate-y-0",
        className,
      )}
    >
      {children}
      <span className="flex w-full items-start justify-between gap-3">
        <span className="font-display text-lg leading-tight">{title}</span>
        <span
          className={cn(
            "mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
            selected ? "border-gold bg-gold text-espresso" : "border-border",
          )}
        >
          {selected && <Check className="size-2.5" strokeWidth={3} />}
        </span>
      </span>
      {subtitle && <span className="text-xs leading-relaxed text-muted-foreground">{subtitle}</span>}
      {meta && <span className="mt-1 text-[0.68rem] uppercase tracking-[0.18em] text-gold">{meta}</span>}
    </button>
  );
}

export function SectionTitle({ eyebrow, title, children, center }: { eyebrow: string; title: ReactNode; children?: ReactNode; center?: boolean }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      <p className="eyebrow">{eyebrow}</p>
      <div className={cn("gold-rule my-4", center && "mx-auto")} />
      <h2 className="text-4xl leading-[1.05] md:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-base leading-relaxed text-muted-foreground">{children}</p>}
    </div>
  );
}
