"use client";

import * as React from "react";

import type { CartItem, Dish, MenuItemAddon, MenuItemVariant, SafetyStatus } from "@/lib/types";

export type MealPersonalization = {
  selectedIngredients: string[];
  removedIngredients: string[];
  selectedAddons: MenuItemAddon[];
  variant: MenuItemVariant | null;
  spiceLevel: "mild" | "medium" | "hot";
  safetyStatus: SafetyStatus;
  safetySummary: string;
  matchedAllergens: string[];
  matchedAvoids: string[];
  specialInstructions?: string;
  allergyNotes?: string;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  addDish: (dish: Dish, personalization: MealPersonalization) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = React.createContext<CartContextValue | null>(null);
const STORAGE_KEY = "safebite-cart-v1";

function getTotals(items: CartItem[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = 0;
  return {
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setItems(migrateCartItems(JSON.parse(stored)));
      }
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [hydrated, items]);

  const addDish = React.useCallback((dish: Dish, personalization: MealPersonalization) => {
    setItems((current) => {
      const lineId = getCartLineId(dish.id, personalization);
      const existing = current.find((item) => item.id === lineId);

      if (existing) {
        return current.map((item) =>
          item.id === lineId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...current,
        {
          id: lineId,
          dishId: dish.id,
          slug: dish.slug,
          name: dish.name,
          imageUrl: dish.imageUrl,
          price:
            dish.price +
            (personalization.variant?.priceDelta ?? 0) +
            personalization.selectedAddons.reduce((sum, addon) => sum + addon.price, 0),
          chefName: dish.chef.name,
          quantity: 1,
          selectedIngredients: personalization.selectedIngredients,
          removedIngredients: personalization.removedIngredients,
          selectedAddons: personalization.selectedAddons,
          variant: personalization.variant,
          spiceLevel: personalization.spiceLevel,
          safetyStatus: personalization.safetyStatus,
          safetySummary: personalization.safetySummary,
          matchedAllergens: personalization.matchedAllergens,
          matchedAvoids: personalization.matchedAvoids,
          specialInstructions: personalization.specialInstructions,
          allergyNotes: personalization.allergyNotes,
          isPersonalized:
            personalization.removedIngredients.length > 0 ||
            personalization.selectedAddons.length > 0 ||
            Boolean(personalization.variant) ||
            personalization.spiceLevel !== dish.spiceLevel ||
            Boolean(personalization.specialInstructions?.trim()) ||
            Boolean(personalization.allergyNotes?.trim())
        }
      ];
    });
  }, []);

  const updateQuantity = React.useCallback((id: string, quantity: number) => {
    setItems((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(0, quantity) } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = React.useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearCart = React.useCallback(() => setItems([]), []);
  const totals = getTotals(items);

  const value = React.useMemo(
    () => ({ items, ...totals, addDish, updateQuantity, removeItem, clearCart }),
    [items, totals.itemCount, totals.subtotal, totals.deliveryFee, totals.total, addDish, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function getCartLineId(dishId: string, personalization: MealPersonalization) {
  return `${dishId}:${hashString(JSON.stringify({
    selected: [...personalization.selectedIngredients].sort(),
    removed: [...personalization.removedIngredients].sort(),
    addons: personalization.selectedAddons.map((addon) => addon.id).sort(),
    variant: personalization.variant?.id ?? "",
    spice: personalization.spiceLevel,
    instructions: personalization.specialInstructions?.trim() ?? "",
    allergies: personalization.allergyNotes?.trim() ?? ""
  }))}`;
}

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash).toString(36);
}

function migrateCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is Partial<CartItem> & { name: string; price: number } =>
      Boolean(item && typeof item === "object" && "name" in item && "price" in item)
    )
    .map((item) => ({
      id: item.id ?? `${item.dishId ?? item.name}:default`,
      dishId: item.dishId ?? item.id ?? item.name,
      slug: item.slug ?? "",
      name: item.name,
      imageUrl: item.imageUrl ?? "",
      price: item.price,
      chefName: item.chefName ?? "SafeBite Kitchen",
      quantity: item.quantity ?? 1,
      selectedIngredients: item.selectedIngredients ?? [],
      removedIngredients: item.removedIngredients ?? [],
      selectedAddons: item.selectedAddons ?? [],
      variant: item.variant ?? null,
      spiceLevel: item.spiceLevel ?? "medium",
      safetyStatus: item.safetyStatus ?? "verify",
      safetySummary: item.safetySummary ?? "Verify item details before ordering.",
      matchedAllergens: item.matchedAllergens ?? [],
      matchedAvoids: item.matchedAvoids ?? [],
      specialInstructions: item.specialInstructions,
      allergyNotes: item.allergyNotes,
      isPersonalized: item.isPersonalized ?? false
    }));
}

export function useCart() {
  const context = React.useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
