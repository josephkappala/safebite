import { Flame, ListChecks, ShieldCheck, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { testimonials } from "@/lib/mock-data";

const stats = [
  { icon: Star, label: "Average rating", value: "4.8/5" },
  { icon: ShieldCheck, label: "Safety review", value: "Before cart" },
  { icon: Flame, label: "Spice choices", value: "Mild-Hot" },
  { icon: ListChecks, label: "Ingredient controls", value: "Removals" }
];

export function TrustSection() {
  return (
    <section className="border-y bg-hofo-ink text-white">
      <div className="container grid gap-10 py-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-normal text-hofo-gold">Why SafeBite</p>
          <h2 className="mt-2 text-3xl font-black tracking-normal sm:text-4xl">Built around transparency and taste.</h2>
          <p className="mt-4 max-w-xl leading-7 text-white/70">
            Every meal exposes its ingredient list before checkout, so customers can remove allergens and tune each dish.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-lg border border-white/10 bg-white/10 p-4">
              <stat.icon aria-hidden="true" className="size-5 text-hofo-gold" />
              <p className="mt-5 text-2xl font-black">{stat.value}</p>
              <p className="mt-1 text-sm text-white/70">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="container grid gap-4 pb-12 md:grid-cols-2">
        {testimonials.map((testimonial) => (
          <Card key={testimonial.name} className="border-white/10 bg-white text-hofo-ink">
            <CardContent className="p-5">
              <p className="text-lg font-semibold leading-7">&ldquo;{testimonial.quote}&rdquo;</p>
              <p className="mt-4 text-sm font-bold text-primary">{testimonial.name}</p>
              <p className="text-sm text-muted-foreground">{testimonial.meta}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
