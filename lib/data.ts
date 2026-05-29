import { categories as mockCategories, demoOrders, dishes as mockDishes } from "@/lib/mock-data";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category, Dish, Order } from "@/lib/types";

function toDish(row: any): Dish {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: row.image_url,
    price: Number(row.price),
    rating: Number(row.rating),
    prepMinutes: row.prep_minutes,
    spiceLevel: row.spice_level,
    spiceLevels: row.spice_levels ?? ["mild", "medium", "hot"],
    calories: row.calories ?? 0,
    tags: row.tags ?? [],
    ingredients: row.ingredients ?? [],
    allergens: row.allergens ?? [],
    possibleAllergens: row.possible_allergens ?? [],
    dietaryTags: row.dietary_tags ?? [],
    removableIngredients: row.removable_ingredients ?? row.ingredients ?? [],
    healthNotes: row.health_notes ?? [],
    ingredientDataStatus: row.ingredient_data_status ?? "partial",
    variants: row.variants ?? [],
    addons: row.addons ?? [],
    category: {
      id: row.category?.id ?? row.categories?.id ?? "uncategorized",
      name: row.category?.name ?? row.categories?.name ?? "Seasonal",
      slug: row.category?.slug ?? row.categories?.slug ?? "seasonal"
    },
    chef: {
      id: row.chef?.id ?? row.chefs?.id ?? "chef",
      name: row.chef?.name ?? row.chefs?.name ?? "SafeBite Kitchen",
      location: row.chef?.location ?? row.chefs?.location ?? "Nearby",
      avatarUrl: row.chef?.avatar_url ?? row.chefs?.avatar_url ?? "",
      rating: Number(row.chef?.rating ?? row.chefs?.rating ?? 4.8),
      ordersCount: Number(row.chef?.orders_count ?? row.chefs?.orders_count ?? 0),
      bio: row.chef?.bio ?? row.chefs?.bio ?? "Freshly cooked home meal."
    }
  };
}

export async function getCatalog(): Promise<{ dishes: Dish[]; categories: Category[]; source: "mock" | "supabase" }> {
  if (!hasSupabaseEnv()) {
    return { dishes: mockDishes, categories: mockCategories, source: "mock" };
  }

  try {
    // Future Swiggy MCP or restaurant API integration can normalize provider menu
    // payloads into this SafeBite Dish shape before safety evaluation.
    const supabase = await createServerSupabaseClient();
    const [dishesResult, categoriesResult] = await Promise.all([
      supabase
        .from("dishes")
        .select(
          "id,name,slug,description,image_url,price,rating,prep_minutes,spice_level,spice_levels,calories,tags,ingredients,allergens,possible_allergens,dietary_tags,removable_ingredients,health_notes,ingredient_data_status,category:categories(id,name,slug),chef:chefs(id,name,location,avatar_url,rating,orders_count,bio)"
        )
        .eq("is_available", true)
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("id,name,slug").order("sort_order", { ascending: true })
    ]);

    if (dishesResult.error || categoriesResult.error || !dishesResult.data?.length) {
      return { dishes: mockDishes, categories: mockCategories, source: "mock" };
    }

    const dbCategories = [{ id: "cat-all", name: "All meals", slug: "all" }, ...(categoriesResult.data as Category[])];

    return {
      dishes: dishesResult.data.map(toDish),
      categories: dbCategories,
      source: "supabase"
    };
  } catch {
    return { dishes: mockDishes, categories: mockCategories, source: "mock" };
  }
}

export async function getDishBySlug(slug: string) {
  const catalog = await getCatalog();
  return {
    dish: catalog.dishes.find((dish) => dish.slug === slug) ?? null,
    related: catalog.dishes.filter((dish) => dish.slug !== slug).slice(0, 3),
    source: catalog.source
  };
}

export async function getCurrentUser() {
  if (!hasSupabaseEnv()) {
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    return user;
  } catch {
    return null;
  }
}

export async function getOrderHistory(): Promise<{ orders: Order[]; source: "mock" | "supabase"; isAuthenticated: boolean }> {
  if (!hasSupabaseEnv()) {
    return { orders: demoOrders, source: "mock", isAuthenticated: false };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      return { orders: demoOrders, source: "mock", isAuthenticated: false };
    }

    const { data, error } = await supabase
      .from("orders")
      .select("id,status,customer_name,customer_phone,delivery_address,subtotal,delivery_fee,total,notes,estimated_delivery_at,created_at,order_items(id,dish_name,quantity,unit_price,selected_ingredients,removed_ingredients,selected_addons,variant_name,spice_level,safety_status,safety_summary,matched_allergens,matched_avoid_ingredients,special_instructions,allergy_notes)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return { orders: demoOrders, source: "mock", isAuthenticated: true };
    }

    return {
      orders: (data ?? []).map((order: any) => ({
        id: order.id,
        status: order.status,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        deliveryAddress: order.delivery_address,
        subtotal: Number(order.subtotal),
        deliveryFee: Number(order.delivery_fee),
        total: Number(order.total),
        notes: order.notes,
        estimatedDeliveryAt: order.estimated_delivery_at,
        createdAt: order.created_at,
        items: (order.order_items ?? []).map((item: any) => ({
          id: item.id,
          dishName: item.dish_name,
          quantity: item.quantity,
          unitPrice: Number(item.unit_price),
          selectedIngredients: item.selected_ingredients ?? [],
          removedIngredients: item.removed_ingredients ?? [],
          selectedAddons: item.selected_addons ?? [],
          variant: item.variant_name ? { id: item.variant_name, name: item.variant_name, description: "", priceDelta: 0, dietaryTags: [] } : null,
          spiceLevel: item.spice_level,
          safetyStatus: item.safety_status,
          safetySummary: item.safety_summary,
          matchedAllergens: item.matched_allergens ?? [],
          matchedAvoids: item.matched_avoid_ingredients ?? [],
          specialInstructions: item.special_instructions,
          allergyNotes: item.allergy_notes
        }))
      })),
      source: "supabase",
      isAuthenticated: true
    };
  } catch {
    return { orders: demoOrders, source: "mock", isAuthenticated: false };
  }
}
