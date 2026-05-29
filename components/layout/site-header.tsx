import Link from "next/link";
import { ShieldCheck, UserRound } from "lucide-react";
import type { User } from "@supabase/supabase-js";

import { Button } from "@/components/ui/button";
import { CartCount } from "@/components/cart/cart-count";

const navItems = [
  { href: "/", label: "Personalize Food" },
  { href: "/orders", label: "History" },
  { href: "/profile", label: "Profile" }
];

export function SiteHeader({ user }: { user: User | null }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/92 backdrop-blur-xl">
      <div className="container flex h-20 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-end gap-3" aria-label="SafeBite home">
          <span className="text-2xl font-black leading-none text-primary sm:text-3xl">SafeBite</span>
          <span className="hidden pb-0.5 text-xs font-bold uppercase tracking-normal text-hofo-green sm:block">
            Allergy-aware meals
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <Button key={item.href} asChild variant="ghost" size="sm">
              <Link href={item.href}>{item.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border bg-white px-3 py-2 text-sm text-muted-foreground lg:flex">
            <ShieldCheck aria-hidden="true" className="size-4 text-hofo-green" />
            Health profile
          </div>
          <Button asChild variant="outline" size="icon" aria-label="Cart">
            <Link href="/cart">
              <CartCount />
            </Link>
          </Button>
          <Button asChild variant={user ? "secondary" : "default"} size="sm">
            <Link href={user ? "/profile" : "/auth"}>
              <UserRound aria-hidden="true" />
              <span className="hidden sm:inline">{user ? "Account" : "Sign in"}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
