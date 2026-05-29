"use client";

import { ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart/cart-provider";

export function CartCount() {
  const { itemCount } = useCart();

  return (
    <span className="relative inline-flex">
      <ShoppingBag aria-hidden="true" className="size-5" />
      {itemCount > 0 ? (
        <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
          {itemCount}
        </span>
      ) : null}
    </span>
  );
}
