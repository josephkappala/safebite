"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SafetyStatusBadge } from "@/components/safety/safety-status-badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/components/cart/cart-provider";
import { SAFEBITE_DISCLAIMER } from "@/lib/safety";
import type { Order } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const DEMO_ORDERS_KEY = "safebite-demo-orders-v1";

export function CartPageClient() {
  const router = useRouter();
  const { items, subtotal, deliveryFee, total, updateQuantity, removeItem, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [form, setForm] = React.useState({
    customerName: "",
    customerPhone: "",
    deliveryAddress: "",
    notes: ""
  });

  async function handleCheckout(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!items.length) {
      toast.error("Your cart is empty");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ ...form, items })
      });

      const payload = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          toast.error("Sign in to place a saved order");
          router.push("/auth");
          return;
        }

        throw new Error(payload.error ?? "Could not place order");
      }

      if (payload.source === "mock") {
        persistDemoOrder({
          id: payload.orderId,
          status: "placed",
          customerName: form.customerName,
          customerPhone: form.customerPhone,
          deliveryAddress: form.deliveryAddress,
          subtotal,
          deliveryFee,
          total,
          notes: form.notes,
          estimatedDeliveryAt: new Date(Date.now() + 35 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
          items: items.map((item) => ({
            id: `${payload.orderId}-${item.id}`,
            dishName: item.name,
            quantity: item.quantity,
            unitPrice: item.price,
            selectedIngredients: item.selectedIngredients,
            removedIngredients: item.removedIngredients,
            selectedAddons: item.selectedAddons,
            variant: item.variant,
            spiceLevel: item.spiceLevel,
            safetyStatus: item.safetyStatus,
            safetySummary: item.safetySummary,
            matchedAllergens: item.matchedAllergens,
            matchedAvoids: item.matchedAvoids,
            specialInstructions: item.specialInstructions,
            allergyNotes: item.allergyNotes
          }))
        });
      }

      clearCart();
      toast.success("Customization saved");
      router.push(`/orders?placed=${payload.orderId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place order");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!items.length) {
    return (
      <section className="container min-h-[58vh] py-16">
        <div className="mx-auto max-w-xl rounded-lg border bg-white p-8 text-center shadow-soft">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-muted">
            <ShoppingBag aria-hidden="true" className="size-7 text-primary" />
          </div>
          <h1 className="mt-5 text-3xl font-black">Your cart is empty</h1>
          <p className="mt-3 text-muted-foreground">Pick a fresh meal and it will appear here.</p>
          <Button asChild className="mt-6">
            <Link href="/#menu">Browse menu</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="container py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-start">
        <div>
          <p className="text-sm font-bold uppercase tracking-normal text-primary">Cart</p>
          <h1 className="mt-2 text-4xl font-black tracking-normal">Review your customized food</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            Customized items include ingredient removals, add-ons, variants, spice level, and SafeBite safety status.
          </p>

          <div className="mt-6 grid gap-4">
            {items.map((item) => (
              <Card key={item.id} className="bg-white">
                <CardContent className="grid gap-4 p-4 sm:grid-cols-[112px_1fr_auto] sm:items-center">
                  <img src={item.imageUrl} alt="" className="aspect-square w-full rounded-md object-cover sm:w-28" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/menu/${item.slug}`} className="text-lg font-black hover:text-primary">
                        {item.name}
                      </Link>
                      <SafetyStatusBadge
                        check={{
                          label: getSafetyLabel(item.safetyStatus),
                          status: item.safetyStatus
                        }}
                      />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.chefName}</p>
                    <CartCustomizationSummary item={item} />
                    <p className="mt-2 font-bold">{formatCurrency(item.price)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <div className="flex items-center rounded-md border bg-background">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <span className="w-10 text-center text-sm font-black">{item.quantity}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-9"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 aria-hidden="true" className="text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <Card className="bg-white lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle>Review details</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleCheckout}>
              <div className="grid gap-2">
                <Label htmlFor="customerName">Name</Label>
                <Input
                  id="customerName"
                  required
                  value={form.customerName}
                  onChange={(event) => setForm((current) => ({ ...current, customerName: event.target.value }))}
                  placeholder="Joseph Kappala"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="customerPhone">Phone</Label>
                <Input
                  id="customerPhone"
                  required
                  value={form.customerPhone}
                  onChange={(event) => setForm((current) => ({ ...current, customerPhone: event.target.value }))}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="deliveryAddress">Restaurant / handoff note</Label>
                <Textarea
                  id="deliveryAddress"
                  required
                  value={form.deliveryAddress}
                  onChange={(event) => setForm((current) => ({ ...current, deliveryAddress: event.target.value }))}
                  placeholder="Confirm with restaurant before ordering"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={form.notes}
                  onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                  placeholder="Spice preference, delivery note"
                />
              </div>

              <Separator />

              <div className="grid gap-2 text-sm">
                <SummaryLine label="Subtotal" value={formatCurrency(subtotal)} />
                <SummaryLine label="Safety review" value="Free" />
                <div className="flex items-center justify-between text-lg font-black">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="rounded-md border bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
                {SAFEBITE_DISCLAIMER}
              </div>

              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Saving customization..." : "Save customization demo"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function CartCustomizationSummary({ item }: { item: ReturnType<typeof useCart>["items"][number] }) {
  const hasDetails =
    item.isPersonalized ||
    item.removedIngredients.length > 0 ||
    Boolean(item.specialInstructions?.trim()) ||
    Boolean(item.allergyNotes?.trim());

  if (!hasDetails) {
    return (
      <p className="mt-2 w-fit rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
        Standard recipe
      </p>
    );
  }

  return (
    <div className="mt-3 grid gap-1.5 rounded-md border bg-muted/40 p-3 text-xs leading-5 text-muted-foreground">
      <p className="font-bold text-primary">SafeBite customization</p>
      <p>
        <span className="font-semibold text-foreground">Safety:</span> {item.safetySummary}
      </p>
      {item.variant ? (
        <p>
          <span className="font-semibold text-foreground">Variant:</span> {item.variant.name}
        </p>
      ) : null}
      <p>
        <span className="font-semibold text-foreground">Spice:</span> {item.spiceLevel}
      </p>
      {item.selectedAddons.length ? (
        <p>
          <span className="font-semibold text-foreground">Add-ons:</span>{" "}
          {item.selectedAddons.map((addon) => addon.name).join(", ")}
        </p>
      ) : null}
      {item.removedIngredients.length ? (
        <p>
          <span className="font-semibold text-foreground">Removed:</span>{" "}
          {item.removedIngredients.join(", ")}
        </p>
      ) : null}
      {item.allergyNotes ? (
        <p>
          <span className="font-semibold text-foreground">Allergies:</span> {item.allergyNotes}
        </p>
      ) : null}
      {item.specialInstructions ? (
        <p>
          <span className="font-semibold text-foreground">Instructions:</span> {item.specialInstructions}
        </p>
      ) : null}
    </div>
  );
}

function getSafetyLabel(status: ReturnType<typeof useCart>["items"][number]["safetyStatus"]) {
  switch (status) {
    case "looks-safe":
      return "Looks Safe";
    case "needs-review":
      return "Needs Review";
    case "high-risk":
      return "High Risk";
    case "verify":
      return "Verify Before Ordering";
  }
}

function persistDemoOrder(order: Order) {
  try {
    const existing = window.localStorage.getItem(DEMO_ORDERS_KEY);
    const orders = existing ? (JSON.parse(existing) as Order[]) : [];
    window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify([order, ...orders].slice(0, 8)));
  } catch {
    window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify([order]));
  }
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-muted-foreground">
      <span>{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}
