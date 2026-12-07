import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { addDays, format } from "date-fns";
import { Button } from "@/components/ui/button";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CreationSummary } from "@/components/scentify/CreationSummary";
import { formatINR } from "@/lib/creation";
import { useHydrated, useScentify } from "@/lib/store";

export const Route = createFileRoute("/confirmation")({
  head: () => ({
    meta: [
      { title: "Order Confirmed — SCENTIFY" },
      { name: "description", content: "Your bespoke Scentify perfume is being blended." },
      { property: "og:title", content: "Order Confirmed — SCENTIFY" },
      { property: "og:description", content: "Your bespoke Scentify perfume is being blended." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Confirmation,
});

function Confirmation() {
  const { orders, lastOrderId, discoveryCoupons } = useScentify();
  const hydrated = useHydrated();
  const order = orders.find((o) => o.id === lastOrderId);

  if (!hydrated) return <div className="min-h-[70vh]" />;

  if (!order) {
    return (
      <div className="container-luxe py-24 text-center">
        <h1 className="text-4xl">No recent order found</h1>
        <Button asChild variant="gold" size="xl" className="mt-8">
          <Link to="/studio">Create a perfume</Link>
        </Button>
      </div>
    );
  }

  const created = new Date(order.createdAt);
  const eta = addDays(created, order.method === "express" ? 4 : 7);
  const hero = order.lines[0]?.creation;

  return (
    <div className="container-luxe pt-12 md:pt-16">
      <div className="mx-auto max-w-2xl text-center animate-fade-up">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-gold-gradient text-espresso">
          <Check className="size-6" />
        </span>
        <p className="eyebrow mt-6">Order {order.id}</p>
        <h1 className="mt-4 text-5xl leading-[1.02] md:text-7xl">
          Thank you, <em>{order.address.fullName.split(" ")[0]}</em>
        </h1>
        <p className="mt-5 text-muted-foreground">
          Your preview order has been saved on this device. No payment, email or shipment has occurred. Sample contact:{" "}
          <span className="text-foreground">{order.address.email}</span>. Illustrative delivery date:{" "}
          <span className="text-foreground">{format(eta, "EEEE, d MMMM")}</span>.
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-2xl border border-gold/40 bg-card p-5"><p className="eyebrow">Your fragrance journey · Preview</p><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{["Confirmed","Blending","Packaging","Delivery"].map((step,i)=><div key={step} className={i===0?"border border-gold p-3 text-sm":"border border-border p-3 text-sm text-muted-foreground"}>{i+1}. {step}<p className="text-xs">{i===0?"Complete":"Pending"}</p></div>)}</div></div>
      {discoveryCoupons.filter(c=>c.orderId===order.id).map(c=><div key={c.code} className="mx-auto mt-5 max-w-xl border border-gold bg-champagne-gradient p-6 text-center"><p className="eyebrow">Your discovery privilege</p><h2 className="mt-2 text-3xl">{formatINR(c.value)} fragrance credit</h2><p className="mt-3 font-mono text-lg">{c.code}</p><p className="mt-2 text-sm">{c.used?"Redeemed":"Redeem once on your next full-size fragrance on this device."}</p><Button asChild variant="gold" className="mt-4"><Link to="/studio">Create my signature</Link></Button></div>)}
      {hero && (
        <div className="mx-auto mt-14 w-56 animate-float md:w-72">
          <PerfumeBottle creation={hero} />
        </div>
      )}

      <div className="mx-auto mt-14 grid max-w-5xl gap-10 lg:grid-cols-[1fr_340px]">
        <div className="space-y-10">
          {order.lines.map((l, i) => (
            <div key={i}>
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-3xl italic">{l.creation.name}</h2>
                <span className="text-sm text-muted-foreground">
                  {l.qty} × {formatINR(l.unitPrice)}
                </span>
              </div>
              <CreationSummary creation={l.creation} />
            </div>
          ))}
        </div>
        <aside className="h-fit space-y-6 border border-border bg-card p-6">
          <div>
            <p className="eyebrow">Delivering to</p>
            <p className="mt-2 text-sm leading-relaxed">
              {order.address.fullName}
              <br />
              {order.address.address}
              <br />
              {order.address.city} {order.address.postcode}
              <br />
              {order.address.country}
            </p>
          </div>
          {order.giftNote && (
            <div>
              <p className="eyebrow">Gift note</p>
              <p className="mt-2 font-display text-lg italic">“{order.giftNote}”</p>
            </div>
          )}
          <dl className="space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatINR(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{order.method === "express" ? "Express" : "Standard"} delivery</dt>
              <dd>{order.delivery ? formatINR(order.delivery) : "Complimentary"}</dd>
            </div>
            {!!order.discoveryDiscount&&<div className="flex justify-between"><dt>Discovery credit</dt><dd>−{formatINR(order.discoveryDiscount)}</dd></div>}
            <div className="flex justify-between border-t border-border pt-3">
              <dt className="eyebrow">Order total (preview)</dt>
              <dd className="font-display text-2xl">{formatINR(order.total)}</dd>
            </div>
            <p className="text-xs text-muted-foreground">Card ending {order.cardLast4} (simulated)</p>
          </dl>
        </aside>
      </div>

      <div className="mt-14 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild variant="gold" size="xl">
          <Link to="/studio">Create another scent</Link>
        </Button>
        <Button asChild variant="outlineLuxe" size="xl">
          <Link to="/account">View my orders</Link>
        </Button>
      </div>
    </div>
  );
}
