"use client";

import * as React from "react";
import { RotateCcw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useHealthProfile } from "@/components/profile/health-profile-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  commonAllergies,
  commonAvoidIngredients,
  dietaryPreferenceOptions,
  healthGoalOptions,
  SAFEBITE_DISCLAIMER
} from "@/lib/safety";
import type { HealthProfile, SpicePreference } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HealthProfileForm() {
  const { profile, updateProfile, resetProfile } = useHealthProfile();
  const [draft, setDraft] = React.useState<HealthProfile>(profile);

  React.useEffect(() => {
    setDraft(profile);
  }, [profile]);

  function toggle(field: "allergies" | "avoidIngredients" | "dietaryPreferences" | "healthGoals", value: string) {
    setDraft((current) => {
      const exists = current[field].includes(value);
      return {
        ...current,
        [field]: exists ? current[field].filter((item) => item !== value) : [...current[field], value]
      };
    });
  }

  function saveProfile() {
    updateProfile(draft);
    toast.success("SafeBite health profile saved");
  }

  return (
    <Card className="bg-white">
      <CardHeader>
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-hofo-basil text-hofo-green">
          <ShieldCheck aria-hidden="true" className="size-5" />
        </div>
        <CardTitle className="text-2xl font-black">SafeBite health profile</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <ProfileSection title="Allergies">
          <ChipGrid values={commonAllergies} selected={draft.allergies} onToggle={(value) => toggle("allergies", value)} />
          <CommaInput
            label="Other allergies"
            placeholder="Shellfish, mustard..."
            value={draft.allergies}
            onChange={(allergies) => setDraft((current) => ({ ...current, allergies }))}
          />
        </ProfileSection>

        <Separator />

        <ProfileSection title="Ingredients to avoid">
          <ChipGrid
            values={commonAvoidIngredients}
            selected={draft.avoidIngredients}
            onToggle={(value) => toggle("avoidIngredients", value)}
          />
          <CommaInput
            label="Other avoid-list ingredients"
            placeholder="Mushroom, vinegar..."
            value={draft.avoidIngredients}
            onChange={(avoidIngredients) => setDraft((current) => ({ ...current, avoidIngredients }))}
          />
        </ProfileSection>

        <Separator />

        <ProfileSection title="Dietary preferences">
          <ChipGrid
            values={dietaryPreferenceOptions}
            selected={draft.dietaryPreferences}
            onToggle={(value) => toggle("dietaryPreferences", value)}
          />
        </ProfileSection>

        <ProfileSection title="Spice preference">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(["any", "mild", "medium", "hot"] as SpicePreference[]).map((level) => (
              <button
                key={level}
                type="button"
                className={cn(
                  "h-10 rounded-md border text-sm font-bold capitalize",
                  draft.spicePreference === level
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-white hover:bg-muted"
                )}
                onClick={() => setDraft((current) => ({ ...current, spicePreference: level }))}
              >
                {level}
              </button>
            ))}
          </div>
        </ProfileSection>

        <ProfileSection title="Health-conscious choices">
          <ChipGrid values={healthGoalOptions} selected={draft.healthGoals} onToggle={(value) => toggle("healthGoals", value)} />
        </ProfileSection>

        <div className="rounded-md border bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
          {SAFEBITE_DISCLAIMER}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={saveProfile}>
            <Save aria-hidden="true" />
            Save health profile
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetProfile();
              toast.success("SafeBite demo profile restored");
            }}
          >
            <RotateCcw aria-hidden="true" />
            Reset demo profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ProfileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3">
      <h3 className="font-black">{title}</h3>
      {children}
    </section>
  );
}

function ChipGrid({
  values,
  selected,
  onToggle
}: {
  values: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((value) => {
        const active = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            className={cn(
              "rounded-full border px-3 py-2 text-sm font-bold transition-colors",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-white text-muted-foreground hover:text-foreground"
            )}
            onClick={() => onToggle(value)}
          >
            {value}
          </button>
        );
      })}
    </div>
  );
}

function CommaInput({
  label,
  placeholder,
  value,
  onChange
}: {
  label: string;
  placeholder: string;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <Input
        value={value.join(", ")}
        onChange={(event) => onChange(event.target.value.split(",").map((item) => item.trim()).filter(Boolean))}
        placeholder={placeholder}
      />
    </div>
  );
}
