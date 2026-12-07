import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useHydrated, useScentify } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/discover", label: "Discover" },
  { to: "/quiz", label: "Create Your Perfume" },
  { to: "/story", label: "Our Story" },
  { to: "/account", label: "Account" },
] as const;

export function SiteHeader() {
  const { cart, profile } = useScentify();
  const hydrated = useHydrated();
  const count = hydrated ? cart.reduce((n, l) => n + l.qty, 0) : 0;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{ backgroundColor: "#fffaf2", color: "#30241d", position: "sticky", top: 0, zIndex: 45, isolation: "isolate", borderBottom: "1px solid #d5bf99" }}
      className={cn(
        "sticky top-0 z-[45] border-b border-border bg-background text-foreground transition-shadow duration-300",
        scrolled || open ? "shadow-sm" : "",
      )}
    >
      <div className="container-luxe flex h-16 items-center justify-between md:h-20">
        <button
          className="-ml-2 p-2 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>

        <Link to="/" className="font-display text-2xl tracking-[0.3em] md:text-[1.7rem]" onClick={() => setOpen(false)}>
          SCENTIFY
        </Link>

        <nav className="hidden items-center gap-5 xl:gap-9 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className={cn("relative whitespace-nowrap text-[0.72rem] font-medium uppercase tracking-[0.14em] text-foreground transition-colors hover:text-gold", n.to === "/account" && "border border-gold/60 px-3 py-2")}
              style={n.to === "/account" ? { backgroundColor: "#30241d", color: "#fffaf2", fontWeight: 600, padding: "10px 14px" } : { color: "#30241d", fontWeight: 600 }}
              activeProps={{ className: "text-foreground after:absolute after:-bottom-2 after:left-0 after:h-px after:w-full after:bg-gold" }}
            >
              {n.to==="/account"?(hydrated&&profile?"My Account":"Login / Sign Up"):n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2"><Link to="/account" style={{backgroundColor:"#30241d",color:"#fffaf2",fontWeight:600}} className="whitespace-nowrap border border-gold/60 px-2 py-2 text-[0.65rem] font-medium uppercase text-foreground lg:hidden" onClick={() => setOpen(false)}>{hydrated&&profile?"Account":"Login"}</Link><Link to="/cart" className="relative -mr-2 p-2" aria-label={`Cart, ${count} items`}>
          <ShoppingBag className="size-5" strokeWidth={1.4} />
          {count > 0 && (
            <span className="absolute right-0 top-0 flex size-4 items-center justify-center rounded-full bg-gold text-[0.6rem] font-medium text-espresso">
              {count}
            </span>
          )}
        </Link></div>
      </div>

      {open && (
        <nav className="container-luxe flex flex-col gap-1 pb-6 lg:hidden animate-fade-up">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: n.to === "/" }}
              className="border-b border-border/60 py-4 font-display text-2xl text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {n.to==="/account"?(hydrated&&profile?"My Account":"Login / Sign Up"):n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
