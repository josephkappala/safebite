import type { Dish, HealthProfile, MenuItemAddon, MenuItemVariant, SafetyCheck } from "@/lib/types";

export const SAFEBITE_DISCLAIMER =
  "SafeBite helps personalize food choices, but users should verify allergy and dietary safety with the restaurant before ordering.";

export const defaultHealthProfile: HealthProfile = {
  allergies: ["Peanuts", "Dairy"],
  avoidIngredients: ["Green chilli", "Onion"],
  dietaryPreferences: ["Vegetarian", "Jain option available"],
  spicePreference: "medium",
  healthGoals: ["Lower spice", "High protein"]
};

export const commonAllergies = [
  "Peanuts",
  "Tree nuts",
  "Dairy",
  "Gluten",
  "Egg",
  "Soy",
  "Sesame"
];

export const commonAvoidIngredients = [
  "Onion",
  "Garlic",
  "Green chilli",
  "Cheese",
  "Ghee",
  "Peanuts",
  "Cashew",
  "Egg",
  "Sauce"
];

export const dietaryPreferenceOptions = [
  "Vegetarian",
  "Vegan option available",
  "Jain option available",
  "Gluten conscious",
  "High protein",
  "Lower spice"
];

export const healthGoalOptions = [
  "Lower spice",
  "Lower dairy",
  "High protein",
  "Plant-forward",
  "Light meal",
  "Avoid fried ingredients"
];

export function evaluateDishSafety(
  dish: Dish,
  profile: HealthProfile,
  options?: {
    selectedIngredients?: string[];
    selectedAddons?: MenuItemAddon[];
    variant?: MenuItemVariant | null;
    spiceLevel?: "mild" | "medium" | "hot";
  }
): SafetyCheck {
  const selectedIngredients = options?.selectedIngredients ?? dish.ingredients;
  const selectedAddons = options?.selectedAddons ?? [];
  const selectedVariant = options?.variant ?? null;
  const selectedSpice = options?.spiceLevel ?? dish.spiceLevel;

  if (dish.ingredientDataStatus === "missing" || selectedIngredients.length === 0) {
    return {
      status: "verify",
      label: "Verify Before Ordering",
      summary: "Ingredient data is missing or incomplete for this item.",
      matchedAllergens: [],
      matchedAvoids: [],
      dietaryMatches: [],
      warnings: ["Ask the kitchen to verify ingredients before ordering."]
    };
  }

  const selectedText = [
    ...selectedIngredients,
    ...dish.allergens,
    ...selectedAddons.flatMap((addon) => [addon.name, ...addon.allergens]),
    selectedVariant?.name ?? ""
  ];

  const matchedAllergens = uniqueMatches(profile.allergies, selectedText);
  const matchedAvoids = uniqueMatches(profile.avoidIngredients, selectedIngredients);
  const dietaryPool = [
    ...dish.dietaryTags,
    ...(selectedVariant?.dietaryTags ?? []),
    ...selectedAddons.flatMap((addon) => addon.dietaryTags)
  ];
  const dietaryMatches = uniqueMatches(profile.dietaryPreferences, dietaryPool);
  const warnings: string[] = [];

  if (matchedAllergens.length) {
    warnings.push(`Contains or may contain: ${matchedAllergens.join(", ")}.`);
  }

  if (matchedAvoids.length) {
    warnings.push(`Includes avoid-list ingredients: ${matchedAvoids.join(", ")}.`);
  }

  if (dish.ingredientDataStatus === "partial") {
    warnings.push("Ingredient data is partial, so kitchen verification is recommended.");
  }

  if (profile.spicePreference !== "any" && selectedSpice !== profile.spicePreference) {
    warnings.push(`Selected spice is ${selectedSpice}; your profile prefers ${profile.spicePreference}.`);
  }

  if (matchedAllergens.length) {
    return {
      status: "high-risk",
      label: "High Risk",
      summary: "This item conflicts with your saved allergy profile.",
      matchedAllergens,
      matchedAvoids,
      dietaryMatches,
      warnings
    };
  }

  if (dish.ingredientDataStatus === "partial") {
    return {
      status: "verify",
      label: "Verify Before Ordering",
      summary: "SafeBite needs better ingredient data before calling this safe.",
      matchedAllergens,
      matchedAvoids,
      dietaryMatches,
      warnings
    };
  }

  if (matchedAvoids.length || warnings.length) {
    return {
      status: "needs-review",
      label: "Needs Review",
      summary: "This item has ingredients or options you may want to adjust.",
      matchedAllergens,
      matchedAvoids,
      dietaryMatches,
      warnings
    };
  }

  return {
    status: "looks-safe",
    label: "Looks Safe",
    summary: dietaryMatches.length
      ? `Matches ${dietaryMatches.join(", ")} with no risky ingredients found.`
      : "No saved allergies or avoid-list ingredients were found.",
    matchedAllergens,
    matchedAvoids,
    dietaryMatches,
    warnings: ["Still verify allergy and dietary safety with the restaurant before ordering."]
  };
}

export function getSafetyTone(status: SafetyCheck["status"]) {
  switch (status) {
    case "looks-safe":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "needs-review":
      return "border-amber-200 bg-amber-50 text-amber-900";
    case "high-risk":
      return "border-red-200 bg-red-50 text-red-800";
    case "verify":
      return "border-sky-200 bg-sky-50 text-sky-800";
  }
}

function uniqueMatches(needles: string[], haystack: string[]) {
  const normalizedHaystack = haystack.map((value) => normalize(value));

  return needles.filter((needle) => {
    const normalizedNeedle = normalize(needle);
    return normalizedHaystack.some(
      (item) => item === normalizedNeedle || item.includes(normalizedNeedle) || normalizedNeedle.includes(item)
    );
  });
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, " ");
}
