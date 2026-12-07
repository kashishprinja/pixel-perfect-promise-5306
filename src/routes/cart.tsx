import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Minus, Pencil, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CreationSummary } from "@/components/scentify/CreationSummary";
import { FREE_STANDARD_THRESHOLD, cartSubtotal, deliveryFee, formatINR, priceCreation } from "@/lib/creation";
import { actions, useHydrated, useScentify } from "@/lib/store";
import { verifyPersonalisationBatch } from "@/lib/personalisation.functions";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — SCENTIFY" },
      { name: "description", content: "Review your bespoke perfumes, adjust quantities and continue to checkout." },
      { property: "og:title", content: "Your Cart — SCENTIFY" },
      { property: "og:description", content: "Review your bespoke perfumes and continue to checkout." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Cart,
});

function Cart() {
  const { cart } = useScentify();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const verifyBatch = useServerFn(verifyPersonalisationBatch);
  const [checking, setChecking] = useState(false);
  const subtotal = cartSubtotal(cart);
  const delivery = deliveryFee(subtotal, "standard");
  const remaining = FREE_STANDARD_THRESHOLD - subtotal;

  const goCheckout = async () => {
    setChecking(true);
    try {
      const result = await verifyBatch({
        data: { items: cart.map((line) => ({ name: line.creation.name, engraving: line.creation.engraving })) },
      });
      if (!result.valid) {
        const item = result.invalidIndex === null ? null : cart[result.invalidIndex];
        toast.error(`${item?.creation.name ?? "A perfume"}: ${result.message}`);
        return;
      }
      navigate({ to: "/checkout" });
    } catch {
      toast.error("We couldn't verify your personalised text. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/cart" />
      <h1 className="mt-10 text-5xl md:text-6xl">
        Your <em>cart</em>
      </h1>

      {!hydrated ? (
        <div className="min-h-[50vh]" />
      ) : cart.length === 0 ? (
        <div className="mt-12 border border-border bg-card px-6 py-20 text-center">
          <p className="font-display text-3xl">Your cart is waiting for its first scent</p>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Compose a perfume in the Studio or start with the quiz to find your signature.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <Link to="/studio">Open the Studio</Link>
            </Button>
            <Button asChild variant="outlineLuxe" size="xl">
              <Link to="/quiz">Take the quiz</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
          <ul className="divide-y divide-border border-y border-border">
            {cart.map((l) => {
              const unit = priceCreation(l.creation).total;
              return (
                <li key={l.id} className="flex gap-5 py-6 md:gap-8">
                  <div className="w-20 shrink-0 bg-champagne-gradient p-2 md:w-28">
                    <PerfumeBottle creation={l.creation} showLabel={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-2xl italic md:text-3xl">{l.creation.name}</h2>
                        <p className="mt-1 text-xs text-muted-foreground">{formatINR(unit)} each</p>
                      </div>
                      <button aria-label={`Remove ${l.creation.name}`} className="p-1 text-muted-foreground hover:text-destructive" onClick={() => actions.removeLine(l.id)}>
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="mt-3">
                      <CreationSummary creation={l.creation} compact />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex h-10 items-center border border-border">
                        <button className="px-3 disabled:opacity-30" aria-label="Decrease quantity" disabled={l.qty <= 1} onClick={() => actions.setQty(l.id, l.qty - 1)}>
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm tabular-nums">{l.qty}</span>
                        <button className="px-3 disabled:opacity-30" aria-label="Increase quantity" disabled={l.qty >= 10} onClick={() => actions.setQty(l.id, l.qty + 1)}>
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <button
                        className="flex items-center gap-1.5 text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
                        onClick={() => {
                          actions.setDraft(l.creation);
                          actions.removeLine(l.id);
                          toast(`${l.creation.name} moved back to the Studio`, { description: "Add it to your cart again when you're done." });
                          navigate({ to: "/studio" });
                        }}
                      >
                        <Pencil className="size-3" /> Edit
                      </button>
                      <span className="font-display text-2xl tabular-nums">{formatINR(unit * l.qty)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit border border-border bg-card p-6 lg:sticky lg:top-24">
            <p className="font-display text-2xl">Summary</p>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatINR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Standard delivery</dt>
                <dd className="tabular-nums">{delivery ? formatINR(delivery) : "Complimentary"}</dd>
              </div>
            </dl>
            {remaining > 0 && (
              <p className="mt-4 bg-secondary px-3 py-2 text-xs text-secondary-foreground">
                Add {formatINR(remaining)} more for complimentary delivery.
              </p>
            )}
            <div className="mt-5 flex items-end justify-between border-t border-border pt-5">
              <span className="eyebrow">Total</span>
              <span className="font-display text-4xl tabular-nums">{formatINR(subtotal + delivery)}</span>
            </div>
            <Button variant="gold" size="xl" className="mt-6 w-full" onClick={goCheckout} disabled={checking}>
              {checking ? <Loader2 className="animate-spin" /> : null}
              {checking ? "Verifying text…" : "Checkout"} {!checking && <ArrowRight />}
            </Button>
            <Button asChild variant="quiet" className="mt-3 w-full">
              <Link to="/studio">Create another perfume</Link>
            </Button>
            <p className="mt-4 text-center text-[0.66rem] text-muted-foreground">Express delivery available at checkout.</p>
          </aside>
        </div>
      )}
    </div>
  );
}
