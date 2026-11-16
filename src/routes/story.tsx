import { createFileRoute, Link } from "@tanstack/react-router";
import atelierImg from "@/assets/story-atelier.jpg";
import trioImg from "@/assets/collection-trio.jpg";
import { Button } from "@/components/ui/button";
import { SectionTitle } from "@/components/scentify/OptionCard";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our Story — The Scentify Atelier" },
      { name: "description", content: "Scentify was founded on a simple belief: the most beautiful perfume is the one composed for you." },
      { property: "og:title", content: "Our Story — The Scentify Atelier" },
      { property: "og:description", content: "The most beautiful perfume is the one composed for you." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Story,
});

const VALUES = [
  { title: "Composed for one", text: "No two Scentify perfumes are alike. Every bottle is blended to a single person's profile." },
  { title: "Rare ingredients", text: "We source Calabrian bergamot, Damask rose, Mysore-style sandalwood and aged agarwood from trusted growers." },
  { title: "Made by hand", text: "Each flacon is macerated, filtered and engraved by hand in small batches in our atelier." },
  { title: "Kind by design", text: "Refillable glass, recycled sleeves and vegan, cruelty-free formulas as standard." },
];

function Story() {
  return (
    <div>
      <section className="container-luxe pt-14 md:pt-20">
        <div className="mx-auto max-w-3xl text-center animate-fade-up">
          <p className="eyebrow">Our Story</p>
          <div className="gold-rule mx-auto my-5" />
          <h1 className="text-5xl leading-[1.02] md:text-7xl">
            The most beautiful perfume is the one <em>composed for you</em>
          </h1>
        </div>
        <img src={atelierImg} alt="A Scentify perfumer blending essences by the atelier window" width={1408} height={1008} className="mt-14 aspect-[16/9] w-full object-cover shadow-luxe" />
      </section>

      <section className="container-luxe grid gap-12 py-24 md:grid-cols-2 md:py-32">
        <SectionTitle eyebrow="The beginning" title={<>A memory, <em>bottled</em></>} />
        <div className="space-y-5 leading-relaxed text-muted-foreground">
          <p>
            Scentify began at a perfumer's bench, with a question we kept hearing: <em>"Can you make something that smells like me?"</em>
          </p>
          <p>
            Fine fragrance has always been made for millions. We wanted to make it for one. So we built a way for anyone to
            sit with a perfumer — through a few honest questions and a studio of rare ingredients — and leave with a scent
            that tells their story.
          </p>
          <p>
            Today every Scentify creation is still blended, filtered and engraved by hand, then wrapped and sent to its new
            home with the care it deserves.
          </p>
        </div>
      </section>

      <section className="bg-champagne-gradient py-24 md:py-32">
        <div className="container-luxe">
          <SectionTitle eyebrow="What we believe" title={<>Four <em>promises</em></>} center />
          <div className="mt-14 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <div key={v.title} className="bg-background p-8">
                <p className="font-display text-3xl text-gold">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-5 text-2xl">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-luxe grid items-center gap-14 py-24 md:grid-cols-2 md:py-32">
        <img src={trioImg} alt="Scentify Monolith, Facette and Orb bottles" width={1200} height={1200} loading="lazy" className="aspect-square w-full object-cover" />
        <div>
          <SectionTitle eyebrow="Your turn" title={<>Begin your <em>story</em></>}>
            Two minutes with our quiz is all it takes to find your fragrance profile.
          </SectionTitle>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <Link to="/quiz">Take the quiz</Link>
            </Button>
            <Button asChild variant="outlineLuxe" size="xl">
              <Link to="/discover">Discover families</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
