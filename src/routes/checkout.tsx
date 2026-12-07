import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Lock } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import {
  EXPRESS_FEE,
  FREE_STANDARD_THRESHOLD,
  STANDARD_FEE,
  cartSubtotal,
  deliveryFee,
  formatINR,
  priceCreation,
  validateCreation,
  textIssue,
  type DeliveryMethod,
} from "@/lib/creation";
import {
  EMPTY_CHECKOUT,
  formatCardNumber,
  formatExpiry,
  validateCheckout,
  type CheckoutForm,
} from "@/lib/checkout";
import { actions, uid, useHydrated, useScentify } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — SCENTIFY" },
      { name: "description", content: "Enter your delivery details and complete your Scentify order." },
      { property: "og:title", content: "Checkout — SCENTIFY" },
      { property: "og:description", content: "Complete your bespoke perfume order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

function Field({ label, error, children, className }: { label: string; error?: string | undefined; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="eyebrow">{label}</span>
      <div className="mt-2">{children}</div>
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

const inputCls = "h-12 rounded-none bg-card text-base";

function Checkout() {
  const { cart, profile, discoveryCoupons } = useScentify();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [form, setForm] = useState<CheckoutForm>(EMPTY_CHECKOUT);
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [giftNote, setGiftNote] = useState("");
  const [isGift,setIsGift]=useState(false);
  const [giftOccasion,setGiftOccasion]=useState("Birthday");
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutForm, string>>>({});
  const [paying, setPaying] = useState(false);
  const [couponInput,setCouponInput]=useState("");
  const [couponCode,setCouponCode]=useState("");
  const [couponMessage,setCouponMessage]=useState("");

  useEffect(() => {
    if (profile) setForm((f) => ({ ...f, fullName: f.fullName || profile.name, email: f.email || profile.email }));
  }, [profile]);

  const contentError = cart.some(l => validateCreation(l.creation).length > 0) ? "Please remove invalid personalised items and return to the studio." : textIssue(giftNote);
  const subtotal = cartSubtotal(cart);
  const delivery = deliveryFee(subtotal, method);
  const eligible=cart.filter(l=>!l.creation.discoverySet).reduce((n,l)=>n+priceCreation(l.creation).total*l.qty,0);
  const coupon=discoveryCoupons.find(c=>!c.used&&c.code===couponCode);
  const discount=eligible&&coupon?Math.min(eligible,coupon.value):0;
  const total = subtotal + delivery-discount;
  const applyCoupon=(code:string)=>{const match=discoveryCoupons.find(c=>!c.used&&c.code.toUpperCase()===code.trim().toUpperCase());if(!eligible||!match){setCouponCode("");setCouponMessage(!eligible?"Add a full-size fragrance to redeem your credit.":"Coupon not found or already redeemed.");return;}setCouponCode(match.code);setCouponInput(match.code);setCouponMessage("Discovery credit applied.");};

  const set = (k: keyof CheckoutForm) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value;
    if (k === "cardNumber") v = formatCardNumber(v);
    if (k === "expiry") v = formatExpiry(v);
    if (k === "cvc") v = v.replace(/\D/g, "").slice(0, 4);
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contentError || paying || !cart.length) return;
    const errs = validateCheckout(form);
    if (form.cardNumber.replace(/\D/g, "") !== "4242424242424242") errs.cardNumber = "Use only the preview payment card 4242 4242 4242 4242.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setPaying(true);
    setTimeout(() => {
      const id = `SCN-${uid()}`;
      actions.placeOrder({
        id,
        createdAt: new Date().toISOString(),
        lines: cart.map((l) => ({ creation: l.creation, qty: l.qty, unitPrice: priceCreation(l.creation).total })),
        subtotal,
        discoveryDiscount:discount,
        redeemedCoupon:discount?couponCode:undefined,
        delivery,
        total,
        method,
        giftNote: giftNote.trim(),
        cardLast4: form.cardNumber.replace(/\D/g, "").slice(-4),
        address: {
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          postcode: form.postcode.trim(),
          country: form.country.trim(),
        },
      });
      navigate({ to: "/confirmation" });
    }, 1800);
  };

  if (!hydrated) return <div className="min-h-[70vh]" />;

  if (cart.length === 0 && !paying) {
    return (
      <div className="container-luxe py-24 text-center">
        <h1 className="text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">Create a perfume before checking out.</p>
        <Button asChild variant="gold" size="xl" className="mt-8">
          <Link to="/studio">Open the Studio</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/checkout" />
      <h1 className="mt-10 text-5xl md:text-6xl">Checkout</h1>
      <div className="mt-5 border border-gold/40 bg-card p-5"><p className="eyebrow">SCENTIFY · Preview Checkout</p><p className="mt-2 text-sm">Explore your purchase journey with sample details. No real payment or delivery.</p><Button type="button" variant="gold" className="mt-3" onClick={()=>{setForm({fullName:"Scentify Guest",email:"guest@example.com",phone:"9999999999",address:"12 Sample Avenue",city:"Delhi",postcode:"110001",country:"India",cardName:"Scentify Guest",cardNumber:"4242 4242 4242 4242",expiry:"12/35",cvc:"123"});setErrors({});}}>Use sample checkout details</Button></div>

      <form onSubmit={submit} noValidate className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-12">
          <section>
            <h2 className="text-3xl">Contact</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Full name" error={errors.fullName} className="sm:col-span-2">
                <Input name="fullName" autoComplete="name" value={form.fullName} onChange={set("fullName")} className={inputCls} />
              </Field>
              <Field label="Email" error={errors.email}>
                <Input name="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} className={inputCls} />
              </Field>
              <Field label="Phone" error={errors.phone}>
                <Input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={inputCls} />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="text-3xl">Delivery</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Street address" error={errors.address} className="sm:col-span-2">
                <Input name="address" autoComplete="street-address" value={form.address} onChange={set("address")} className={inputCls} />
              </Field>
              <Field label="City" error={errors.city}>
                <Input name="city" autoComplete="address-level2" value={form.city} onChange={set("city")} className={inputCls} />
              </Field>
              <Field label="Postal code" error={errors.postcode}>
                <Input name="postcode" autoComplete="postal-code" value={form.postcode} onChange={set("postcode")} className={inputCls} />
              </Field>
              <Field label="Country" error={errors.country} className="sm:col-span-2">
                <Input name="country" autoComplete="country-name" value={form.country} onChange={set("country")} className={inputCls} />
              </Field>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {(
                [
                  { id: "standard", title: "Standard", text: "3–5 working days after blending", fee: subtotal >= FREE_STANDARD_THRESHOLD ? "Complimentary" : formatINR(STANDARD_FEE) },
                  { id: "express", title: "Express", text: "1–2 working days after blending", fee: formatINR(EXPRESS_FEE) },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={method === m.id}
                  onClick={() => setMethod(m.id)}
                  className={cn(
                    "border bg-card p-4 text-left transition-all",
                    method === m.id ? "border-gold ring-1 ring-gold/40" : "border-border hover:border-gold-soft",
                  )}
                >
                  <span className="flex justify-between">
                    <span className="font-display text-xl">{m.title}</span>
                    <span className="text-sm">{m.fee}</span>
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">{m.text}</span>
                </button>
              ))}
            </div>

            {contentError && <p role="alert" className="mt-4 text-sm text-destructive">{contentError}</p>}
            <div className="mt-6 border border-gold/40 bg-card p-5"><p className="eyebrow">The Gift Atelier</p><label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={isGift} onChange={e=>{setIsGift(e.target.checked);if(!e.target.checked)setGiftNote("");}}/>This fragrance is a gift</label>{isGift&&<div className="mt-4 space-y-4"><p className="text-xs text-muted-foreground">Use the recipient's details in the delivery form. A personalised gift message is complimentary; your selected packaging remains unchanged.</p><Field label="Occasion"><select value={giftOccasion} onChange={e=>setGiftOccasion(e.target.value)} className="h-12 w-full border border-border bg-background px-3">{["Birthday","Graduation","Anniversary","Wedding","Festive celebration","Thank you"].map(o=><option key={o}>{o}</option>)}</select></Field><div className="flex flex-wrap gap-2"><Button type="button" variant="outlineLuxe" onClick={()=>setGiftNote(giftOccasion==="Thank you"?"A little thank you, with heartfelt appreciation.":"Wishing you a beautiful "+giftOccasion.toLowerCase()+" and many memorable moments.")}>Suggest a message</Button></div><Field label="Your gift message"><Textarea value={giftNote} maxLength={200} onChange={e=>setGiftNote(e.target.value)} placeholder="A few thoughtful words…" className="min-h-24 rounded-none bg-background"/></Field><div className="border border-border bg-champagne-gradient p-5 text-center"><p className="eyebrow">SCENTIFY · {giftOccasion}</p><p className="mt-3 font-display text-xl italic">{giftNote||"Your personal message appears here."}</p><p className="mt-3 text-xs">{giftNote.length}/200 characters</p></div></div>}</div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-3xl">Payment</h2>
              <span className="flex items-center gap-1.5 text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
                <Lock className="size-3" /> Simulated · no real charge
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Preview payment — use test card <span className="text-foreground">4242 4242 4242 4242</span>, any future expiry and any CVC.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Name on card" error={errors.cardName} className="sm:col-span-2">
                <Input name="cardName" autoComplete="cc-name" value={form.cardName} onChange={set("cardName")} className={inputCls} />
              </Field>
              <Field label="Card number" error={errors.cardNumber} className="sm:col-span-2">
                <Input name="cardNumber" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000" value={form.cardNumber} onChange={set("cardNumber")} className={cn(inputCls, "tracking-widest")} />
              </Field>
              <Field label="Expiry" error={errors.expiry}>
                <Input name="expiry" inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={form.expiry} onChange={set("expiry")} className={inputCls} />
              </Field>
              <Field label="CVC" error={errors.cvc}>
                <Input name="cvc" inputMode="numeric" autoComplete="off" placeholder="123" value={form.cvc} onChange={set("cvc")} className={inputCls} />
              </Field>
            </div>
          </section>
        </div>

        <aside className="h-fit border border-border bg-card p-6 lg:sticky lg:top-24">
          <p className="font-display text-2xl">Your order</p>
          <ul className="mt-5 space-y-4">
            {cart.map((l) => (
              <li key={l.id} className="flex items-center gap-4">
                <div className="w-12 shrink-0">
                  <PerfumeBottle creation={l.creation} showLabel={false} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg italic">{l.creation.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {l.creation.discoverySet?"4 × 5 ml":l.creation.size+" ml"} · Qty {l.qty}
                  </p>
                </div>
                <span className="text-sm tabular-nums">{formatINR(priceCreation(l.creation).total * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border border-gold/40 p-3"><p className="eyebrow">Discovery credit</p><div className="mt-2 flex gap-2"><Input aria-label="Discovery coupon" value={couponInput} onChange={e=>setCouponInput(e.target.value)} placeholder="Enter coupon"/><Button type="button" variant="outlineLuxe" disabled={paying} onClick={()=>applyCoupon(couponInput)}>Apply</Button></div>{discoveryCoupons.filter(c=>!c.used).map(c=><button key={c.code} type="button" disabled={paying} className="mt-2 block text-xs underline" onClick={()=>applyCoupon(c.code)}>Use {formatINR(c.value)} credit · {c.code}</button>)}{couponMessage&&<p role="status" className="mt-2 text-xs">{couponMessage}</p>}{discount>0&&<button type="button" disabled={paying} className="mt-2 text-xs underline" onClick={()=>{setCouponCode("");setCouponInput("");setCouponMessage("");}}>Remove credit</button>}</div>
          <dl className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
            {discount>0&&<div className="flex justify-between text-gold"><dt>Discovery credit</dt><dd>−{formatINR(discount)}</dd></div>}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{formatINR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{method === "express" ? "Express" : "Standard"} delivery</dt>
              <dd className="tabular-nums">{delivery ? formatINR(delivery) : "Complimentary"}</dd>
            </div>
          </dl>
          <div className="mt-5 flex items-end justify-between border-t border-border pt-5">
            <span className="eyebrow">Total</span>
            <span className="font-display text-4xl tabular-nums">{formatINR(total)}</span>
          </div>
          <Button type="submit" variant="gold" size="xl" className="mt-6 w-full" disabled={paying || !!contentError}>
            {paying ? (
              <>
                <Loader2 className="animate-spin" /> Processing payment…
              </>
            ) : (
              <>Confirm preview order · {formatINR(total)}</>
            )}
          </Button>
        </aside>
      </form>
    </div>
  );
}
