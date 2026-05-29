"use client";

import { SafetyStatusBadge } from "@/components/safety/safety-status-badge";
import { useHealthProfile } from "@/components/profile/health-profile-provider";
import { evaluateDishSafety } from "@/lib/safety";
import type { Dish } from "@/lib/types";

export function DishSafetyBadge({ dish }: { dish: Dish }) {
  const { profile } = useHealthProfile();
  const check = evaluateDishSafety(dish, profile);

  return <SafetyStatusBadge check={check} />;
}
