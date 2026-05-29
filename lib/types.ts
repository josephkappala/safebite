export type Category = {
  id: string;
  name: string;
  slug: string;
};

export type Chef = {
  id: string;
  name: string;
  location: string;
  avatarUrl: string;
  rating: number;
  ordersCount: number;
  bio: string;
};

export type Dish = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number;
  rating: number;
  prepMinutes: number;
  spiceLevel: "mild" | "medium" | "hot";
  spiceLevels: Array<"mild" | "medium" | "hot">;
  calories: number;
  tags: string[];
  ingredients: string[];
  allergens: string[];
  possibleAllergens: string[];
  dietaryTags: string[];
  removableIngredients: string[];
  healthNotes: string[];
  ingredientDataStatus: "complete" | "partial" | "missing";
  variants: MenuItemVariant[];
  addons: MenuItemAddon[];
  category: Category;
  chef: Chef;
};

export type MenuItemVariant = {
  id: string;
  name: string;
  description: string;
  priceDelta: number;
  dietaryTags: string[];
};

export type MenuItemAddon = {
  id: string;
  name: string;
  price: number;
  allergens: string[];
  dietaryTags: string[];
};

export type SpicePreference = "any" | "mild" | "medium" | "hot";

export type HealthProfile = {
  allergies: string[];
  avoidIngredients: string[];
  dietaryPreferences: string[];
  spicePreference: SpicePreference;
  healthGoals: string[];
};

export type SafetyStatus = "looks-safe" | "needs-review" | "high-risk" | "verify";

export type SafetyCheck = {
  status: SafetyStatus;
  label: "Looks Safe" | "Needs Review" | "High Risk" | "Verify Before Ordering";
  summary: string;
  matchedAllergens: string[];
  matchedAvoids: string[];
  dietaryMatches: string[];
  warnings: string[];
};

export type CartItem = {
  id: string;
  dishId: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  chefName: string;
  quantity: number;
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
  isPersonalized: boolean;
};

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type Order = {
  id: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  notes?: string | null;
  estimatedDeliveryAt?: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    dishName: string;
    quantity: number;
    unitPrice: number;
    selectedIngredients?: string[];
    removedIngredients?: string[];
    selectedAddons?: MenuItemAddon[];
    variant?: MenuItemVariant | null;
    spiceLevel?: "mild" | "medium" | "hot";
    safetyStatus?: SafetyStatus;
    safetySummary?: string;
    matchedAllergens?: string[];
    matchedAvoids?: string[];
    specialInstructions?: string | null;
    allergyNotes?: string | null;
  }>;
};
