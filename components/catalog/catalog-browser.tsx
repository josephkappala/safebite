"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Search, ShieldCheck, Sparkles } from "lucide-react";

import { DishCard } from "@/components/catalog/dish-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category, Dish } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

export function CatalogBrowser({
  dishes,
  categories,
  source
}: {
  dishes: Dish[];
  categories: Category[];
  source: "mock" | "supabase";
}) {
  const [query, setQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState("all");
  const featured = dishes[0];

  const filteredDishes = React.useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return dishes.filter((dish) => {
      const matchesCategory = activeCategory === "all" || dish.category.slug === activeCategory;
      const matchesQuery =
        !normalizedQuery ||
        [dish.name, dish.description, dish.chef.name, dish.category.name, ...dish.tags]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, dishes, query]);

  return (
    <>
      <section className="food-grain border-b">
        <div className="container grid min-h-[calc(100vh-5rem)] gap-10 py-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-14">
          <div className="grid gap-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border bg-white px-3 py-2 text-sm font-semibold text-hofo-green shadow-sm">
              <Sparkles aria-hidden="true" className="size-4 text-primary" />
              Allergy-aware personalization before cart
            </div>
            <div className="grid gap-4">
              <h1 className="max-w-3xl text-5xl font-black leading-[0.96] tracking-normal text-hofo-ink sm:text-6xl lg:text-7xl">
                Choose every bite before it reaches your table.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                Review ingredients, allergens, avoid-list matches, add-ons, variants, and spice levels before anything reaches your cart.
              </p>
            </div>

            <div className="grid gap-3 rounded-lg border bg-white p-3 shadow-soft sm:grid-cols-[1fr_auto]">
              <label className="relative block">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search biryani, thali, healthy bowls..."
                  className="h-12 border-0 bg-muted/60 pl-10 shadow-none focus-visible:ring-1"
                />
              </label>
              <Button asChild size="lg" className="h-12">
                <Link href="#menu">
                  Personalize menu
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-3 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 font-semibold shadow-sm">
                <ShieldCheck aria-hidden="true" className="size-4 text-hofo-green" />
                Health-profile checks
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 font-semibold shadow-sm">
                <MapPin aria-hidden="true" className="size-4 text-primary" />
                Allergen visibility
              </span>
              <span className="inline-flex items-center rounded-full bg-white px-3 py-2 font-semibold shadow-sm">
                {source === "supabase" ? "Live menu" : "Sample menu"}
              </span>
            </div>
          </div>

          {featured ? (
            <div className="relative min-h-[460px] overflow-hidden rounded-lg border bg-white shadow-soft">
              <img
                src={featured.imageUrl}
                alt={featured.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hofo-ink/80 via-hofo-ink/20 to-transparent" />
              <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
                <Badge variant="gold">Today&apos;s special</Badge>
                <div className="rounded-full bg-white px-3 py-2 text-sm font-black text-hofo-green">
                  {featured.rating} rated
                </div>
              </div>
              <div className="absolute bottom-5 left-5 right-5 rounded-lg bg-white/95 p-4 backdrop-blur">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-primary">{featured.chef.name}</p>
                    <h2 className="mt-1 text-2xl font-black">{featured.name}</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                      {featured.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">from</p>
                    <p className="text-3xl font-black">{formatCurrency(featured.price)}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section id="menu" className="container py-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-normal text-primary">SafeBite menu</p>
            <h2 className="mt-2 text-3xl font-black tracking-normal sm:text-4xl">Safety badges before you personalize</h2>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => setActiveCategory(category.slug)}
                className={cn(
                  "h-10 shrink-0 rounded-full border px-4 text-sm font-bold transition-colors",
                  activeCategory === category.slug
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>

        {filteredDishes.length === 0 ? (
          <div className="mt-10 rounded-lg border bg-white p-8 text-center">
            <p className="text-lg font-bold">No matching meals found.</p>
            <p className="mt-2 text-sm text-muted-foreground">Try another search or category.</p>
          </div>
        ) : null}
      </section>
    </>
  );
}
