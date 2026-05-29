import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="container grid gap-8 py-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div>
          <div className="text-4xl font-black leading-none text-primary">SafeBite</div>
          <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            Personalize food around allergies, health needs, and ingredient preferences before adding to cart.
          </p>
        </div>
        <div className="grid gap-2 text-sm">
          <p className="font-semibold">Explore</p>
          <Link className="text-muted-foreground hover:text-foreground" href="/">
            Menu
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/orders">
            Saved reviews
          </Link>
          <Link className="text-muted-foreground hover:text-foreground" href="/cart">
            Cart
          </Link>
        </div>
        <div className="grid gap-2 text-sm">
          <p className="font-semibold">Safety Checks</p>
          <p className="text-muted-foreground">Looks Safe</p>
          <p className="text-muted-foreground">Needs Review</p>
          <p className="text-muted-foreground">High Risk</p>
        </div>
      </div>
    </footer>
  );
}
