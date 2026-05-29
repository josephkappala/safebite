"use client";

import * as React from "react";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  HeartPulse,
  MinusCircle,
  Plus,
  ShieldCheck,
  X
} from "lucide-react";
import { toast } from "sonner";

import { useCart } from "@/components/cart/cart-provider";
import { useHealthProfile } from "@/components/profile/health-profile-provider";
import { SafetyStatusBadge } from "@/components/safety/safety-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { evaluateDishSafety, SAFEBITE_DISCLAIMER } from "@/lib/safety";
import type { Dish, MenuItemAddon, MenuItemVariant } from "@/lib/types";
import { cn, formatCurrency } from "@/lib/utils";

export function PersonalizeMealDialog({
  dish,
  open,
  onOpenChange
}: {
  dish: Dish;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { addDish } = useCart();
  const { profile } = useHealthProfile();
  const [selectedIngredients, setSelectedIngredients] = React.useState<string[]>(dish.ingredients);
  const [selectedAddons, setSelectedAddons] = React.useState<MenuItemAddon[]>([]);
  const [selectedVariant, setSelectedVariant] = React.useState<MenuItemVariant | null>(dish.variants[0] ?? null);
  const [spiceLevel, setSpiceLevel] = React.useState<"mild" | "medium" | "hot">(dish.spiceLevel);
  const [kitchenNote, setKitchenNote] = React.useState("");
  const [allergyNote, setAllergyNote] = React.useState("");

  React.useEffect(() => {
    if (!open) {
      return;
    }

    setSelectedIngredients(dish.ingredients);
    setSelectedAddons([]);
    setSelectedVariant(dish.variants[0] ?? null);
    setSpiceLevel(dish.spiceLevel);
    setKitchenNote("");
    setAllergyNote(profile.allergies.length ? `Allergy profile: ${profile.allergies.join(", ")}` : "");
  }, [dish, open, profile.allergies]);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onOpenChange, open]);

  const removedIngredients = dish.ingredients.filter((ingredient) => !selectedIngredients.includes(ingredient));
  const safetyCheck = React.useMemo(
    () =>
      evaluateDishSafety(dish, profile, {
        selectedIngredients,
        selectedAddons,
        variant: selectedVariant,
        spiceLevel
      }),
    [dish, profile, selectedAddons, selectedIngredients, selectedVariant, spiceLevel]
  );
  const canAdd = selectedIngredients.length > 0;
  const subtotal =
    dish.price +
    (selectedVariant?.priceDelta ?? 0) +
    selectedAddons.reduce((sum, addon) => sum + addon.price, 0);
  const avoidMatches = profile.avoidIngredients.filter((avoid) =>
    dish.ingredients.some((ingredient) => ingredient.toLowerCase().includes(avoid.toLowerCase()))
  );

  if (!open) {
    return null;
  }

  function toggleIngredient(ingredient: string) {
    setSelectedIngredients((current) =>
      current.includes(ingredient)
        ? current.filter((selected) => selected !== ingredient)
        : [...current, ingredient]
    );
  }

  function toggleAddon(addon: MenuItemAddon) {
    setSelectedAddons((current) =>
      current.some((item) => item.id === addon.id)
        ? current.filter((item) => item.id !== addon.id)
        : [...current, addon]
    );
  }

  function confirmCustomization() {
    addDish(dish, {
      selectedIngredients,
      removedIngredients,
      selectedAddons,
      variant: selectedVariant,
      spiceLevel,
      safetyStatus: safetyCheck.status,
      safetySummary: safetyCheck.summary,
      matchedAllergens: safetyCheck.matchedAllergens,
      matchedAvoids: safetyCheck.matchedAvoids,
      specialInstructions: kitchenNote.trim(),
      allergyNotes: allergyNote.trim()
    });

    toast.success(`${dish.name} customized with ${safetyCheck.label}`);
    onOpenChange(false);
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-50 grid place-items-center bg-hofo-ink/50 p-2 backdrop-blur-sm sm:p-4"
      data-testid={`personalize-${dish.slug}`}
      role="dialog"
    >
      <div className="max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-lg border bg-white shadow-soft">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-normal text-primary">SafeBite Personalization</p>
            <h2 className="text-xl font-black tracking-normal sm:text-2xl">Safety check before cart</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            aria-label="Cancel personalization"
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-[240px_1fr]">
              <img src={dish.imageUrl} alt={dish.name} className="aspect-[4/3] w-full rounded-lg border object-cover" />
              <div className="rounded-lg border bg-muted/35 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-black">{dish.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{dish.chef.name}</p>
                  </div>
                  <SafetyStatusBadge check={safetyCheck} />
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{dish.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {dish.allergens.map((allergen) => (
                    <Badge key={allergen} variant="outline" className="border-red-200 bg-red-50 text-red-800">
                      Contains {allergen}
                    </Badge>
                  ))}
                  {dish.dietaryTags.map((tag) => (
                    <Badge key={tag} variant="muted">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <section className="rounded-lg border bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-black">Base ingredients</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Remove ingredients that conflict with allergies, health goals, or personal preference.
                  </p>
                </div>
                <Badge variant={removedIngredients.length ? "gold" : "secondary"}>
                  {removedIngredients.length ? `${removedIngredients.length} removed` : "All selected"}
                </Badge>
              </div>

              {avoidMatches.length ? (
                <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900">
                  Ingredients you may want to avoid: {avoidMatches.join(", ")}
                </div>
              ) : null}

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {dish.ingredients.map((ingredient) => {
                  const checked = selectedIngredients.includes(ingredient);
                  const removable = dish.removableIngredients.includes(ingredient);
                  const allergyHit = safetyCheck.matchedAllergens.some((allergen) =>
                    ingredient.toLowerCase().includes(allergen.toLowerCase())
                  );

                  return (
                    <label
                      key={ingredient}
                      className={cn(
                        "flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md border bg-white px-3 py-2 text-sm font-semibold transition-colors",
                        checked ? "border-hofo-green/25" : "border-primary/30 bg-primary/5 text-muted-foreground"
                      )}
                    >
                      <span className={cn("grid gap-0.5", !checked && "line-through")}>
                        <span>{ingredient}</span>
                        <span className="text-[11px] font-medium text-muted-foreground">
                          {allergyHit ? "Allergy match" : removable ? "Removable" : "Base"}
                        </span>
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleIngredient(ingredient)}
                        className="size-4 accent-hofo-green"
                        aria-label={`Include ${ingredient}`}
                        data-testid={`ingredient-${dish.slug}-${ingredient.toLowerCase().replaceAll(" ", "-")}`}
                      />
                    </label>
                  );
                })}
              </div>

              {!canAdd ? (
                <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-destructive">
                  <AlertTriangle aria-hidden="true" className="size-4" />
                  Keep at least one ingredient selected.
                </p>
              ) : null}
            </section>

            <section className="grid gap-4 lg:grid-cols-2">
              <OptionPanel title="Variant options">
                {dish.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    className={cn(
                      "w-full rounded-md border p-3 text-left transition-colors",
                      selectedVariant?.id === variant.id ? "border-primary bg-primary/10" : "bg-white hover:bg-muted"
                    )}
                    onClick={() => setSelectedVariant(variant)}
                  >
                    <span className="flex items-center justify-between gap-3 text-sm font-black">
                      {variant.name}
                      <span>{variant.priceDelta >= 0 ? "+" : ""}{formatCurrency(variant.priceDelta)}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">{variant.description}</span>
                  </button>
                ))}
              </OptionPanel>

              <OptionPanel title="Add-on options">
                {dish.addons.map((addon) => {
                  const checked = selectedAddons.some((item) => item.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      className={cn(
                        "w-full rounded-md border p-3 text-left transition-colors",
                        checked ? "border-primary bg-primary/10" : "bg-white hover:bg-muted"
                      )}
                      onClick={() => toggleAddon(addon)}
                    >
                      <span className="flex items-center justify-between gap-3 text-sm font-black">
                        {addon.name}
                        <span>+{formatCurrency(addon.price)}</span>
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                        {addon.allergens.length ? `Contains ${addon.allergens.join(", ")}` : "No listed allergens"}
                      </span>
                    </button>
                  );
                })}
              </OptionPanel>
            </section>
          </div>

          <aside className="grid gap-4 lg:sticky lg:top-24">
            <div className="rounded-lg border bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-normal text-primary">SafeBite status</p>
                  <h3 className="mt-1 text-2xl font-black">{safetyCheck.label}</h3>
                </div>
                <HeartPulse aria-hidden="true" className="size-7 text-primary" />
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{safetyCheck.summary}</p>
              <div className="mt-4 grid gap-2">
                {safetyCheck.warnings.map((warning) => (
                  <p key={warning} className="flex items-start gap-2 rounded-md bg-muted/70 p-3 text-sm font-semibold">
                    <ChevronRight aria-hidden="true" className="mt-0.5 size-4 text-primary" />
                    {warning}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-lg border bg-white p-4">
              <p className="font-black">Dietary preference match</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.dietaryPreferences.map((preference) => {
                  const matched = safetyCheck.dietaryMatches.includes(preference);
                  return (
                    <Badge key={preference} variant={matched ? "secondary" : "outline"}>
                      {matched ? "Matches " : "Check "} {preference}
                    </Badge>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border bg-white p-4">
              <p className="font-black">Spice level</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {dish.spiceLevels.map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={cn(
                      "h-10 rounded-md border text-sm font-bold capitalize",
                      spiceLevel === level ? "border-primary bg-primary text-primary-foreground" : "bg-white hover:bg-muted"
                    )}
                    onClick={() => setSpiceLevel(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Profile preference: {profile.spicePreference}</p>
            </div>

            <div className="rounded-lg border bg-white p-4">
              <label className="text-sm font-bold" htmlFor={`allergies-${dish.slug}`}>
                Allergy note to kitchen
              </label>
              <Textarea
                id={`allergies-${dish.slug}`}
                value={allergyNote}
                onChange={(event) => setAllergyNote(event.target.value)}
                placeholder="Peanut allergy, no dairy, gluten-free preference..."
                className="mt-2 min-h-20"
              />
            </div>

            <div className="rounded-lg border bg-white p-4">
              <label className="text-sm font-bold" htmlFor={`instructions-${dish.slug}`}>
                Kitchen note
              </label>
              <Textarea
                id={`instructions-${dish.slug}`}
                value={kitchenNote}
                onChange={(event) => setKitchenNote(event.target.value)}
                placeholder="Less spicy, sauce on the side, extra lemon..."
                className="mt-2 min-h-24"
              />
            </div>

            <div className="rounded-lg border bg-muted/50 p-4 text-xs leading-5 text-muted-foreground">
              {SAFEBITE_DISCLAIMER}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-muted-foreground">Customized total</span>
                <span className="text-2xl font-black">{formatCurrency(subtotal)}</span>
              </div>
              <Button type="button" size="lg" disabled={!canAdd} onClick={confirmCustomization}>
                <ShieldCheck aria-hidden="true" />
                Confirm customization
              </Button>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function OptionPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-white p-4">
      <p className="mb-3 font-black">{title}</p>
      <div className="grid gap-2">{children}</div>
    </section>
  );
}
