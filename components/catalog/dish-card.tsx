import Link from "next/link";
import { Clock3, Heart, Star } from "lucide-react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { DishSafetyBadge } from "@/components/safety/dish-safety-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatEta } from "@/lib/utils";
import type { Dish } from "@/lib/types";

export function DishCard({ dish }: { dish: Dish }) {
  return (
    <Card className="group overflow-hidden bg-white">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={dish.imageUrl}
          alt={dish.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Button
          size="icon"
          variant="outline"
          className="absolute right-3 top-3 size-9 rounded-full border-white/70 bg-white/90"
          aria-label={`Save ${dish.name}`}
        >
          <Heart aria-hidden="true" className="size-4" />
        </Button>
        <Badge variant="gold" className="absolute bottom-3 left-3">
          {dish.category.name}
        </Badge>
      </div>
      <CardContent className="grid gap-4 p-4">
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <DishSafetyBadge dish={dish} />
            {dish.allergens.slice(0, 2).map((allergen) => (
              <Badge key={allergen} variant="outline" className="border-red-200 bg-red-50 text-red-800">
                {allergen}
              </Badge>
            ))}
          </div>
          <div className="flex items-start justify-between gap-3">
            <Link href={`/menu/${dish.slug}`} className="text-lg font-bold leading-tight hover:text-primary">
              {dish.name}
            </Link>
            <div className="flex items-center gap-1 rounded-full bg-hofo-basil px-2 py-1 text-xs font-bold text-hofo-green">
              <Star aria-hidden="true" className="size-3 fill-current" />
              {dish.rating}
            </div>
          </div>
          <p className="line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{dish.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock3 aria-hidden="true" className="size-3.5" />
            {formatEta(dish.prepMinutes)}
          </span>
          <span>{dish.chef.name}</span>
          <span>{dish.spiceLevel} spice</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Starting at</p>
            <p className="text-xl font-black">{formatCurrency(dish.price)}</p>
          </div>
          <AddToCartButton dish={dish} size="sm" />
        </div>
      </CardContent>
    </Card>
  );
}
