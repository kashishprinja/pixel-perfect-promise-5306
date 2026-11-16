import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-espresso text-espresso-foreground">
      <div className="container-luxe grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl tracking-[0.3em]">SCENTIFY</p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-70">
            Bespoke perfumes, composed around who you are. Hand-blended in small batches and bottled to order.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-gold-soft">Create</p>
          <Link to="/quiz" className="block opacity-75 hover:opacity-100">Fragrance Quiz</Link>
          <Link to="/studio" className="block opacity-75 hover:opacity-100">Perfume Studio</Link>
          <Link to="/discover" className="block opacity-75 hover:opacity-100">Fragrance Families</Link>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-gold-soft">Maison</p>
          <Link to="/story" className="block opacity-75 hover:opacity-100">Our Story</Link>
          <Link to="/account" className="block opacity-75 hover:opacity-100">Account</Link>
          <Link to="/cart" className="block opacity-75 hover:opacity-100">Cart</Link>
        </div>
      </div>
      <div className="container-luxe border-t border-espresso-foreground/15 py-6 text-xs opacity-60">
        © {new Date().getFullYear()} Scentify Parfums. Crafted with care.
      </div>
    </footer>
  );
}
