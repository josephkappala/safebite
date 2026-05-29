"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, CookingPot, PackageCheck, ShieldCheck, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SafetyStatusBadge } from "@/components/safety/safety-status-badge";
import { Separator } from "@/components/ui/separator";
import type { Order, OrderStatus } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const DEMO_ORDERS_KEY = "safebite-demo-orders-v1";

const statusSteps: Array<{ status: OrderStatus; label: string; icon: LucideIcon }> = [
  { status: "placed", label: "Saved", icon: CheckCircle2 },
  { status: "confirmed", label: "Reviewed", icon: ShieldCheck },
  { status: "preparing", label: "Customized", icon: CookingPot },
  { status: "out_for_delivery", label: "Kitchen note", icon: Clock3 },
  { status: "delivered", label: "Ready to verify", icon: PackageCheck }
];

export function OrdersClient({
  fallbackOrders,
  source,
  isAuthenticated,
  placed
}: {
  fallbackOrders: Order[];
  source: "mock" | "supabase";
  isAuthenticated: boolean;
  placed?: string;
}) {
  const [localOrders, setLocalOrders] = React.useState<Order[]>([]);

  React.useEffect(() => {
    if (source !== "mock") {
      return;
    }

    try {
      const stored = window.localStorage.getItem(DEMO_ORDERS_KEY);
      setLocalOrders(stored ? JSON.parse(stored) : []);
    } catch {
      setLocalOrders([]);
    }
  }, [source]);

  const orders = source === "mock" && localOrders.length ? localOrders : fallbackOrders;

  return (
    <section className="container min-h-[65vh] py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-normal text-primary">Customization history</p>
          <h1 className="mt-2 text-4xl font-black tracking-normal">Saved SafeBite reviews</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            {source === "supabase" ? "Your saved customization history is synced." : "Sample customization history is shown until Supabase is connected."}
          </p>
        </div>
        <Button asChild>
          <Link href="/#menu">Personalize another</Link>
        </Button>
      </div>

      {placed ? (
        <div className="mt-6 rounded-lg border border-hofo-green/30 bg-hofo-basil p-4 font-semibold text-hofo-green">
          Customization {placed} was saved for demo review.
        </div>
      ) : null}

      {!isAuthenticated && source === "mock" ? (
        <div className="mt-6 rounded-lg border bg-white p-4 text-sm text-muted-foreground">
          <Link href="/auth" className="font-bold text-primary hover:underline">
            Sign in
          </Link>{" "}
          to sync SafeBite health profiles and saved customizations with Supabase.
        </div>
      ) : null}

      <div className="mt-6 grid gap-5">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </section>
  );
}

function OrderCard({ order }: { order: Order }) {
  return (
    <Card className="bg-white">
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="text-xl font-black">Review #{order.id.slice(0, 8)}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {new Intl.DateTimeFormat("en-IN", {
              dateStyle: "medium",
              timeStyle: "short"
            }).format(new Date(order.createdAt))}
          </p>
        </div>
        <Badge variant="gold">
          demo review
        </Badge>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="grid gap-2">
            {order.items.map((item) => (
              <div key={item.id} className="grid gap-2 rounded-md border bg-white p-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span>
                    {item.quantity} x {item.dishName}
                  </span>
                  <span className="font-semibold">{formatCurrency(item.quantity * item.unitPrice)}</span>
                </div>
                {item.safetyStatus ? (
                  <SafetyStatusBadge
                    check={{
                      label: getSafetyLabel(item.safetyStatus),
                      status: item.safetyStatus
                    }}
                    className="w-fit"
                  />
                ) : null}
                <OrderItemCustomization item={item} />
              </div>
            ))}
          </div>
          <div className="rounded-md bg-muted p-4 md:min-w-56">
            <Summary label="Subtotal" value={formatCurrency(order.subtotal)} />
            <Summary label="Safety review" value="Free" />
            <Separator className="my-3" />
            <Summary label="Total" value={formatCurrency(order.total)} strong />
          </div>
        </div>
        <div className="rounded-md border bg-background p-4 text-sm text-muted-foreground">
          Review note <span className="font-semibold text-foreground">{order.deliveryAddress}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function OrderItemCustomization({ item }: { item: Order["items"][number] }) {
  const removedIngredients = item.removedIngredients ?? [];

  if (!removedIngredients.length && !item.specialInstructions && !item.allergyNotes) {
    return <p className="text-xs font-semibold text-muted-foreground">Standard recipe</p>;
  }

  return (
    <div className="grid gap-1 text-xs leading-5 text-muted-foreground">
      <p className="font-bold text-primary">SafeBite customization</p>
      {item.safetySummary ? (
        <p>
          <span className="font-semibold text-foreground">Safety:</span> {item.safetySummary}
        </p>
      ) : null}
      {item.variant ? (
        <p>
          <span className="font-semibold text-foreground">Variant:</span> {item.variant.name}
        </p>
      ) : null}
      {item.spiceLevel ? (
        <p>
          <span className="font-semibold text-foreground">Spice:</span> {item.spiceLevel}
        </p>
      ) : null}
      {item.selectedAddons?.length ? (
        <p>
          <span className="font-semibold text-foreground">Add-ons:</span>{" "}
          {item.selectedAddons.map((addon) => addon.name).join(", ")}
        </p>
      ) : null}
      {removedIngredients.length ? (
        <p>
          <span className="font-semibold text-foreground">Removed:</span>{" "}
          {removedIngredients.join(", ")}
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

function getSafetyLabel(status: NonNullable<Order["items"][number]["safetyStatus"]>) {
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

function OrderTimeline({ status }: { status: OrderStatus }) {
  const activeIndex = Math.max(
    0,
    statusSteps.findIndex((step) => step.status === status)
  );

  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {statusSteps.map((step, index) => {
        const isActive = index <= activeIndex;
        return (
          <div
            key={step.status}
            className={`rounded-md border p-3 ${isActive ? "border-primary bg-primary/10 text-foreground" : "bg-muted/50 text-muted-foreground"}`}
          >
            <step.icon aria-hidden="true" className={`size-5 ${isActive ? "text-primary" : ""}`} />
            <p className="mt-3 text-sm font-bold">{step.label}</p>
          </div>
        );
      })}
    </div>
  );
}

function Summary({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 text-sm ${strong ? "font-black" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span className={strong ? "" : "font-semibold text-foreground"}>{value}</span>
    </div>
  );
}
