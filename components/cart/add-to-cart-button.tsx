"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PersonalizeMealDialog } from "@/components/cart/personalize-meal-dialog";
import type { Dish } from "@/lib/types";

export function AddToCartButton({
  dish,
  size = "default",
  className
}: {
  dish: Dish;
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button
        size={size}
        className={className}
        data-testid={`add-${dish.slug}`}
        onClick={() => setOpen(true)}
      >
        <Plus aria-hidden="true" />
        Add
      </Button>
      <PersonalizeMealDialog dish={dish} open={open} onOpenChange={setOpen} />
    </>
  );
}
