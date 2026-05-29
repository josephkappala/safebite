import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { SafetyCheck, SafetyStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusConfig: Record<SafetyStatus, { icon: typeof CheckCircle2; className: string }> = {
  "looks-safe": {
    icon: CheckCircle2,
    className: "border-emerald-200 bg-emerald-50 text-emerald-800"
  },
  "needs-review": {
    icon: AlertTriangle,
    className: "border-amber-200 bg-amber-50 text-amber-900"
  },
  "high-risk": {
    icon: ShieldAlert,
    className: "border-red-200 bg-red-50 text-red-800"
  },
  verify: {
    icon: HelpCircle,
    className: "border-sky-200 bg-sky-50 text-sky-800"
  }
};

export function SafetyStatusBadge({
  check,
  className
}: {
  check: Pick<SafetyCheck, "label" | "status">;
  className?: string;
}) {
  const config = statusConfig[check.status];

  return (
    <Badge variant="outline" className={cn("gap-1.5 font-black", config.className, className)}>
      <config.icon aria-hidden="true" className="size-3.5" />
      {check.label}
    </Badge>
  );
}
