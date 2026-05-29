import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, Flame, Leaf, Star, UserRound, type LucideIcon } from "lucide-react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { DishCard } from "@/components/catalog/dish-card";
import { DishSafetyBadge } from "@/components/safety/dish-safety-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getDishBySlug } from "@/lib/data";
import { formatCurrency, formatEta } from "@/lib/utils";

export default async function DishPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { dish, related } = await getDishBySlug(slug);

  if (!dish) {
    notFound();
  }

  return (
    <>
      <section className="container py-8">
        <Button asChild variant="ghost" className="mb-6 px-0">
          <Link href="/#menu">
            <ArrowLeft aria-hidden="true" />
            Back to menu
          </Link>
        </Button>

        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div className="overflow-hidden rounded-lg border bg-white shadow-soft">
            <img src={dish.imageUrl} alt={dish.name} className="aspect-[4/3] w-full object-cover lg:aspect-[5/4]" />
          </div>

          <div className="grid gap-5">
            <div>
              <Badge variant="gold">{dish.category.name}</Badge>
              <div className="mt-3">
                <DishSafetyBadge dish={dish} />
              </div>
              <h1 className="mt-4 text-4xl font-black leading-tight tracking-normal sm:text-5xl">{dish.name}</h1>
              <p className="mt-4 text-lg leading-8 text-muted-foreground">{dish.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <InfoTile icon={Star} label="Rating" value={dish.rating.toString()} />
              <InfoTile icon={Clock3} label="ETA" value={formatEta(dish.prepMinutes)} />
              <InfoTile icon={Flame} label="Spice" value={dish.spiceLevel} />
              <InfoTile icon={Leaf} label="Calories" value={`${dish.calories}`} />
            </div>

            <Card className="bg-white">
              <CardContent className="grid gap-5 p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Meal price</p>
                    <p className="text-4xl font-black">{formatCurrency(dish.price)}</p>
                  </div>
                  <AddToCartButton dish={dish} size="lg" className="min-w-32" />
                </div>
                <Separator />
                <div>
                  <p className="font-bold">Ingredients and allergen tags</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {dish.ingredients.map((ingredient) => (
                      <Badge key={ingredient} variant="muted">
                        {ingredient}
                      </Badge>
                    ))}
                    {dish.allergens.map((allergen) => (
                      <Badge key={allergen} variant="outline" className="border-red-200 bg-red-50 text-red-800">
                        Contains {allergen}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardContent className="flex gap-4 p-5">
                {dish.chef.avatarUrl ? (
                  <img src={dish.chef.avatarUrl} alt="" className="size-14 rounded-full object-cover" />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-full bg-muted">
                    <UserRound aria-hidden="true" className="size-6" />
                  </div>
                )}
                <div>
                  <p className="font-black">{dish.chef.name}</p>
                  <p className="text-sm text-muted-foreground">{dish.chef.location}</p>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{dish.chef.bio}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="container pb-14">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-normal text-primary">You may also like</p>
            <h2 className="mt-1 text-3xl font-black">More fresh picks</h2>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <DishCard key={item.id} dish={item} />
          ))}
        </div>
      </section>
    </>
  );
}

function InfoTile({
  icon: Icon,
  label,
  value
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <Icon aria-hidden="true" className="size-5 text-primary" />
      <p className="mt-4 text-sm text-muted-foreground">{label}</p>
      <p className="font-black capitalize">{value}</p>
    </div>
  );
}
