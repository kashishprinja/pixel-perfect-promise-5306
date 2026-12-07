import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import heroImg from "@/assets/hero-perfume.jpg";
import trioImg from "@/assets/collection-trio.jpg";
import packagingImg from "@/assets/packaging.jpg";
import atelierImg from "@/assets/story-atelier.jpg";
import { Button } from "@/components/ui/button";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { SectionTitle } from "@/components/scentify/OptionCard";
import { FAMILIES, noteById } from "@/lib/catalog";
import { FEATURED } from "@/lib/collections";
import { formatINR, priceCreation } from "@/lib/creation";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SCENTIFY — Your Scent. Your Story." },
      { name: "description", content: "Compose a bespoke perfume around your personality, mood and occasions. Take the quiz, blend your notes, engrave your bottle." },
      { property: "og:title", content: "SCENTIFY — Your Scent. Your Story." },
      { property: "og:description", content: "Compose a bespoke perfume around your personality, mood and occasions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const STEPS = [
  { n: "01", title: "Discover", text: "Explore six fragrance families and find the world you're drawn to." },
  { n: "02", title: "Take the quiz", text: "Six questions on personality, mood and moments shape your profile." },
  { n: "03", title: "Compose", text: "Blend top, heart and base notes in the Studio and watch your bottle come alive." },
  { n: "04", title: "Receive", text: "Hand-blended, engraved and delivered in your chosen keepsake packaging." },
];

function Home() {
  const navigate = useNavigate();

  return (
    <div>
      {/* Hero */}
      <section className="relative -mt-16 flex min-h-[92svh] items-end overflow-hidden md:-mt-20 md:items-center">
        <img
          src={heroImg}
          alt="SCENTIFY signature perfume bottle on travertine in warm sunlight"
          width={1600}
          height={1104}
          className="absolute inset-0 h-full w-full animate-slow-zoom object-cover object-[72%_center]"
        />
        <div className="absolute inset-0 bg-veil" />
        <div className="container-luxe relative pb-14 pt-32 md:py-0">
          <div className="max-w-xl animate-fade-up">
            <p className="eyebrow">Maison de parfum personnalisé</p>
            <h1 className="mt-5 text-6xl leading-[0.95] md:text-8xl">
              Your Scent.
              <br />
              <em className="text-gold-gradient">Your Story.</em>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              A perfume composed around who you are — your personality, your moods, the moments you want to remember.
            </p>
            <p className="mt-5 inline-block border border-gold/50 bg-background/80 px-4 py-2 text-sm">Launch offer · Create from ₹700 · Free engraving</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="gold" size="xl">
                <Link to="/quiz">
                  Create Your Signature Scent <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outlineLuxe" size="xl">
                <Link to="/discover">Explore Families</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Ribbon */}
      <div className="border-y border-border bg-secondary/60">
        <div className="container-luxe flex flex-wrap justify-center gap-x-10 gap-y-2 py-4 text-[0.66rem] uppercase tracking-[0.26em] text-muted-foreground">
          <span>Hand-blended to order</span>
          <span className="hidden md:inline">·</span>
          <span>13 rare ingredients</span>
          <span className="hidden md:inline">·</span>
          <span>Complimentary engraving & standard packaging</span>
          <span className="hidden md:inline">·</span>
          <span>Free standard delivery from ₹1,999</span>
        </div>
      </div>

      {/* How it works */}
      <section className="container-luxe py-24 md:py-32">
        <SectionTitle eyebrow="The Journey" title={<>From a feeling to <em>a flacon</em></>} center>
          Four quiet steps between you and a fragrance no one else in the world will wear.
        </SectionTitle>
        <div className="mt-16 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="bg-background p-8 transition-colors hover:bg-card">
              <p className="font-display text-4xl text-gold">{s.n}</p>
              <h3 className="mt-6 text-2xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured collections */}
      <section className="bg-champagne-gradient py-24 md:py-32">
        <div className="container-luxe grid items-center gap-14 lg:grid-cols-2">
          <div className="relative">
            <img src={trioImg} alt="Three Scentify bottle designs: Monolith, Facette and Orb" width={1200} height={1200} loading="lazy" className="aspect-[4/5] w-full object-cover shadow-luxe" />
            <div className="absolute -bottom-6 -right-2 hidden bg-background px-6 py-4 shadow-soft md:block">
              <p className="eyebrow">Three silhouettes</p>
              <p className="font-display text-xl italic">Monolith · Facette · Orb</p>
            </div>
          </div>
          <div>
            <SectionTitle eyebrow="Featured Collection" title={<>The Atelier <em>Signatures</em></>}>
              Our perfumers' favourite compositions — wear them as they are, or open one in the Studio and make it yours.
            </SectionTitle>
            <div className="mt-10 divide-y divide-border border-y border-border">
              {FEATURED.map((f) => (
                <div key={f.id} className="flex items-center gap-5 py-6">
                  <div className="w-20 shrink-0">
                    <PerfumeBottle creation={f.creation} showLabel={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-2xl">{f.title}</h3>
                      <span className="text-sm text-muted-foreground">{formatINR(priceCreation(f.creation).total)}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{f.story}</p>
                    <p className="mt-1 text-[0.66rem] uppercase tracking-[0.18em] text-gold">
                      {[...f.creation.top, ...f.creation.heart, ...f.creation.base].map((id) => noteById(id)?.name).join(" · ")}
                    </p>
                    <div className="mt-3 flex gap-5">
                      <button
                        className="text-[0.68rem] uppercase tracking-[0.2em] underline-offset-4 hover:underline"
                        onClick={() => {
                          actions.setDraft(f.creation);
                          navigate({ to: "/studio" });
                        }}
                      >
                        Personalise
                      </button>
                      <button
                        className="text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        onClick={() => {
                          actions.addToCart(f.creation);
                          toast.success(`${f.title} added to your cart`);
                        }}
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Families */}
      <section className="container-luxe py-24 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle eyebrow="Fragrance Families" title={<>Six worlds of <em>scent</em></>} />
          <Button asChild variant="outlineLuxe" size="lg">
            <Link to="/discover">Discover all</Link>
          </Button>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {FAMILIES.map((f) => (
            <Link key={f.id} to="/discover" className="group relative block aspect-[3/4] overflow-hidden">
              <img src={f.image} alt={`${f.name} fragrance ingredients`} width={912} height={1104} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/70 to-transparent p-4 pt-16">
                <p className="font-display text-2xl text-espresso-foreground">{f.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Packaging */}
      <section className="container-luxe grid items-center gap-14 pb-24 md:pb-32 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <SectionTitle eyebrow="The Finishing Touch" title={<>Engraved, wrapped, <em>yours</em></>}>
            Choose your bottle, cap and keepsake packaging, then add a name, a date or a few words — engraved by hand
            in our atelier.
          </SectionTitle>
          <Button asChild variant="luxe" size="xl" className="mt-10">
            <Link to="/studio">Enter the Perfume Studio</Link>
          </Button>
        </div>
        <img src={packagingImg} alt="Ivory linen gift box and walnut heirloom case" width={1200} height={1200} loading="lazy" className="order-1 aspect-square w-full object-cover shadow-luxe lg:order-2" />
      </section>

      {/* Story */}
      <section className="relative overflow-hidden">
        <img src={atelierImg} alt="A perfumer blending essences in the Scentify atelier" width={1408} height={1008} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-espresso/60" />
        <div className="container-luxe relative py-28 text-center text-espresso-foreground md:py-40">
          <p className="eyebrow text-gold-soft">Our Story</p>
          <h2 className="mx-auto mt-6 max-w-3xl text-4xl leading-tight md:text-6xl">
            "A perfume should feel like a memory you haven't made yet."
          </h2>
          <Button asChild variant="gold" size="xl" className="mt-10">
            <Link to="/story">Read our story</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
