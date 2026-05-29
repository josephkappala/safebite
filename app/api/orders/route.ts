import { NextResponse } from "next/server";

import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { CartItem } from "@/lib/types";

type CheckoutPayload = {
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  notes?: string;
  items?: CartItem[];
};

export async function POST(request: Request) {
  const payload = (await request.json()) as CheckoutPayload;
  const items = payload.items ?? [];

  if (!payload.customerName || !payload.customerPhone || !payload.deliveryAddress || !items.length) {
    return NextResponse.json({ error: "Missing checkout details" }, { status: 400 });
  }

  if (!hasSupabaseEnv()) {
    return NextResponse.json({
      orderId: `demo-${Date.now()}`,
      source: "mock"
    });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const requestedIds = items.map((item) => item.dishId ?? item.id);
  const { data: dishRows, error: dishesError } = await supabase
    .from("dishes")
    .select("id,name,price")
    .in("id", requestedIds)
    .eq("is_available", true);

  if (dishesError || !dishRows || dishRows.length !== new Set(requestedIds).size) {
    return NextResponse.json({ error: "One or more dishes are unavailable" }, { status: 400 });
  }

  const dishById = new Map(dishRows.map((dish) => [dish.id, dish]));
  const normalizedItems = items.map((item) => {
    const dish = dishById.get(item.dishId ?? item.id)!;
    return {
      dishId: dish.id,
      dishName: dish.name,
      quantity: Math.max(1, item.quantity),
      unitPrice: Number(item.price || dish.price),
      selectedIngredients: item.selectedIngredients ?? [],
      removedIngredients: item.removedIngredients ?? [],
      selectedAddons: item.selectedAddons ?? [],
      variant: item.variant ?? null,
      spiceLevel: item.spiceLevel ?? "medium",
      safetyStatus: item.safetyStatus ?? "verify",
      safetySummary: item.safetySummary ?? "Verify before ordering.",
      matchedAllergens: item.matchedAllergens ?? [],
      matchedAvoids: item.matchedAvoids ?? [],
      specialInstructions: item.specialInstructions?.trim() || null,
      allergyNotes: item.allergyNotes?.trim() || null
    };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = 0;
  const total = subtotal + deliveryFee;
  const estimatedDeliveryAt = new Date(Date.now() + 35 * 60 * 1000).toISOString();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      customer_name: payload.customerName,
      customer_phone: payload.customerPhone,
      delivery_address: payload.deliveryAddress,
      subtotal,
      delivery_fee: deliveryFee,
      total,
      notes: payload.notes ?? null,
      estimated_delivery_at: estimatedDeliveryAt
    })
    .select("id")
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Could not create order" }, { status: 500 });
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    normalizedItems.map((item) => ({
      order_id: order.id,
      dish_id: item.dishId,
      dish_name: item.dishName,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      selected_ingredients: item.selectedIngredients,
      removed_ingredients: item.removedIngredients,
      selected_addons: item.selectedAddons,
      variant_name: item.variant?.name ?? null,
      spice_level: item.spiceLevel,
      safety_status: item.safetyStatus,
      safety_summary: item.safetySummary,
      matched_allergens: item.matchedAllergens,
      matched_avoid_ingredients: item.matchedAvoids,
      special_instructions: item.specialInstructions,
      allergy_notes: item.allergyNotes
    }))
  );

  if (itemsError) {
    return NextResponse.json({ error: "Could not create order items" }, { status: 500 });
  }

  return NextResponse.json({
    orderId: order.id,
    source: "supabase"
  });
}
