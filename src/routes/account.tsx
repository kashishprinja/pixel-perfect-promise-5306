import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CreationSummary } from "@/components/scentify/CreationSummary";
import { formatINR, priceCreation } from "@/lib/creation";
import { QUIZ, profileTitle } from "@/lib/quiz";
import { actions, useHydrated, useScentify } from "@/lib/store";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account — SCENTIFY" },
      { name: "description", content: "Your fragrance profile, saved creations and order history." },
      { property: "og:title", content: "My Account — SCENTIFY" },
      { property: "og:description", content: "Your fragrance profile, saved creations and order history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Account,
});

function Account() {
  const { profile, quiz, library, orders } = useScentify();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  if (!hydrated) return <div className="min-h-[70vh]" />;

  return (
    <div className="container-luxe pt-12 md:pt-16">
      <p className="eyebrow">Account</p>
      <h1 className="mt-4 text-5xl md:text-6xl">
        {profile ? (
          <>
            Welcome back, <em>{profile.name.split(" ")[0]}</em>
          </>
        ) : (
          <>
            Your <em>atelier</em>
          </>
        )}
      </h1>

      {!profile ? (
        <form
          className="mt-10 max-w-xl border border-border bg-card p-6 md:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
              toast.error("Please enter your name and a valid email.");
              return;
            }
            actions.setProfile({ name: name.trim(), email: email.trim() });
            toast.success("Your profile is saved on this device");
          }}
        >
          <p className="font-display text-2xl">Create your profile</p>
          <p className="mt-1 text-sm text-muted-foreground">We'll pre-fill checkout and keep your creations together on this device.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-none bg-background" />
            <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-none bg-background" />
          </div>
          <Button type="submit" variant="luxe" size="lg" className="mt-6">
            Save profile
          </Button>
        </form>
      ) : (
        <div className="mt-4 flex items-center gap-6 text-sm text-muted-foreground">
          <span>{profile.email}</span>
          <button className="underline underline-offset-4 hover:text-foreground" onClick={() => actions.setProfile(null)}>
            Sign out
          </button>
        </div>
      )}

      {/* Profile */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-3xl">Fragrance profile</h2>
        {quiz.completed ? (
          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-display text-4xl italic text-gold">{profileTitle(quiz.answers)}</p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                {QUIZ.map((q) => (
                  <span key={q.key}>
                    {q.eyebrow}: <span className="text-foreground">{q.options.find((o) => o.value === quiz.answers[q.key])?.label}</span>
                  </span>
                ))}
              </div>
            </div>
            <Button asChild variant="outlineLuxe" size="lg">
              <Link to="/quiz" onClick={() => actions.resetQuiz()}>Retake quiz</Link>
            </Button>
          </div>
        ) : (
          <p className="mt-4 text-muted-foreground">
            You haven't taken the quiz yet.{" "}
            <Link to="/quiz" className="text-foreground underline underline-offset-4">Discover your profile</Link>
          </p>
        )}
      </section>

      {/* Library */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-3xl">Saved creations</h2>
        {library.length === 0 ? (
          <p className="mt-4 text-muted-foreground">
            Save perfumes from the <Link to="/studio" className="text-foreground underline underline-offset-4">Studio</Link> to find them here.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {library.map((s) => (
              <div key={s.id} className="flex gap-4 border border-border bg-card p-5">
                <div className="w-16 shrink-0">
                  <PerfumeBottle creation={s.creation} showLabel={false} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-2xl italic">{s.creation.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatINR(priceCreation(s.creation).total)} · {format(new Date(s.savedAt), "d MMM yyyy")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.64rem] uppercase tracking-[0.16em]">
                    <button
                      className="hover:text-gold"
                      onClick={() => {
                        actions.setDraft(s.creation);
                        navigate({ to: "/studio" });
                      }}
                    >
                      Open
                    </button>
                    <button
                      className="hover:text-gold"
                      onClick={() => {
                        actions.addToCart(s.creation);
                        toast.success(`${s.creation.name} added to your cart`);
                      }}
                    >
                      Add to cart
                    </button>
                    <button className="text-muted-foreground hover:text-destructive" onClick={() => actions.removeFromLibrary(s.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Orders */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-3xl">Order history</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="mt-6 space-y-6">
            {orders.map((o) => (
              <details key={o.id} className="group border border-border bg-card p-5">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                  <span>
                    <span className="font-display text-xl">{o.id}</span>
                    <span className="ml-3 text-xs text-muted-foreground">{format(new Date(o.createdAt), "d MMM yyyy")}</span>
                  </span>
                  <span className="text-sm">
                    {o.lines.reduce((n, l) => n + l.qty, 0)} items · <span className="font-display text-xl">{formatINR(o.total)}</span>
                  </span>
                </summary>
                <div className="mt-5 space-y-6">
                  {o.lines.map((l, i) => (
                    <div key={i}>
                      <p className="mb-2 font-display text-lg italic">
                        {l.creation.name} <span className="text-sm not-italic text-muted-foreground">× {l.qty}</span>
                      </p>
                      <CreationSummary creation={l.creation} />
                    </div>
                  ))}
                  <Button
                    variant="outlineLuxe"
                    size="sm"
                    onClick={() => {
                      o.lines.forEach((l) => actions.addToCart(l.creation, l.qty));
                      toast.success("Order added to your cart");
                    }}
                  >
                    Reorder
                  </Button>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
