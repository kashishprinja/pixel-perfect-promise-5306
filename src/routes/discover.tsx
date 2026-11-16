import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { FAMILIES, noteById, type Family } from "@/lib/catalog";
import { DEFAULT_CREATION } from "@/lib/creation";
import { actions, useScentify } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover Fragrance Families — SCENTIFY" },
      { name: "description", content: "Floral, Woody, Citrus, Fresh, Oriental and Gourmand — explore the six fragrance families behind every Scentify creation." },
      { property: "og:title", content: "Discover Fragrance Families — SCENTIFY" },
      { property: "og:description", content: "Explore the six fragrance families behind every Scentify creation." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Discover,
});

function Discover() {
  const navigate = useNavigate();
  const { draft } = useScentify();

  const startWith = (f: Family) => {
    actions.setQuizAnswer("family", f.id);
    actions.setDraft({
      ...DEFAULT_CREATION,
      ...draft,
      top: [...f.recipe.top],
      heart: [...f.recipe.heart],
      base: [...f.recipe.base],
    });
    navigate({ to: "/studio" });
  };

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/discover" />
      <header className="mx-auto mt-14 max-w-2xl text-center animate-fade-up">
        <p className="eyebrow">Discover</p>
        <div className="gold-rule mx-auto my-4" />
        <h1 className="text-5xl leading-[1.02] md:text-7xl">
          The six <em>families</em>
        </h1>
        <p className="mt-5 text-muted-foreground">
          Every great perfume belongs to a family. Find the one that feels like home — then let the quiz refine it into
          something entirely yours.
        </p>
      </header>

      <div className="mt-20 space-y-20 md:space-y-28">
        {FAMILIES.map((f, i) => (
          <article key={f.id} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
            <div className={cn("overflow-hidden", i % 2 === 1 && "md:order-2")}>
              <img
                src={f.image}
                alt={`${f.name} fragrance family ingredients`}
                width={912}
                height={1104}
                loading={i < 2 ? "eager" : "lazy"}
                className="aspect-[4/5] w-full object-cover transition-transform duration-[1.5s] hover:scale-105"
              />
            </div>
            <div className={cn(i % 2 === 1 && "md:order-1")}>
              <p className="font-display text-5xl text-gold">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-3 text-5xl md:text-6xl">{f.name}</h2>
              <p className="eyebrow mt-3">{f.tagline}</p>
              <p className="mt-6 leading-relaxed text-muted-foreground">{f.description}</p>
              <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-border pt-6 text-sm">
                <div>
                  <dt className="eyebrow">Key notes</dt>
                  <dd className="mt-2 font-display text-lg">{f.keyNotes.join(", ")}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Wear it for</dt>
                  <dd className="mt-2 text-muted-foreground">{f.mood}</dd>
                </div>
              </dl>
              <p className="mt-6 text-[0.68rem] uppercase tracking-[0.18em] text-muted-foreground">
                Studio starting blend:{" "}
                <span className="text-foreground">
                  {[...f.recipe.top, ...f.recipe.heart, ...f.recipe.base].map((id) => noteById(id)?.name).join(" · ")}
                </span>
              </p>
              <Button variant="luxe" size="lg" className="mt-8" onClick={() => startWith(f)}>
                Compose a {f.name} scent <ArrowRight />
              </Button>
            </div>
          </article>
        ))}
      </div>

      <section className="mt-28 border border-border bg-card p-10 text-center md:p-16">
        <p className="eyebrow">Not sure yet?</p>
        <h2 className="mt-4 text-4xl md:text-5xl">Let us find your family</h2>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          Six questions. Two minutes. A fragrance profile drawn from your personality, mood and moments.
        </p>
        <Button asChild variant="gold" size="xl" className="mt-8">
          <Link to="/quiz">Take the fragrance quiz</Link>
        </Button>
      </section>
    </div>
  );
}
