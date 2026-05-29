import Link from "next/link";
import { LogOut, Mail, ShieldCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HealthProfileForm } from "@/components/profile/health-profile-form";
import { Separator } from "@/components/ui/separator";
import { getCurrentUser } from "@/lib/data";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  const backendReady = hasSupabaseEnv();

  return (
    <section className="container min-h-[65vh] py-10">
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-normal text-primary">Profile</p>
        <h1 className="mt-2 text-4xl font-black tracking-normal">Your SafeBite profile</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Save allergies, avoid-list ingredients, dietary preferences, spice preference, and health choices so SafeBite can evaluate every menu item.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="bg-white">
          <CardHeader>
            <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-hofo-basil text-hofo-green">
              <UserRound aria-hidden="true" className="size-6" />
            </div>
            <CardTitle className="text-2xl font-black">{user?.email ?? "Guest customer"}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Mail aria-hidden="true" className="size-4 text-primary" />
                  Signed in with Supabase Auth
                </div>
                <Button asChild variant="outline">
                  <Link href="/logout">
                    <LogOut aria-hidden="true" />
                    Sign out
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm leading-6 text-muted-foreground">
                  Sign in to sync health profile and customizations when Supabase is configured.
                </p>
                <Button asChild>
                  <Link href="/auth">Sign in</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-xl font-black">SafeBite readiness</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <ReadinessItem
              label="Catalog"
              value="Menu items include ingredients, allergens, variants, add-ons, and spice options"
              active
            />
            <Separator />
            <ReadinessItem
              label="Safety engine"
              value="Local MVP checks allergies, avoid-list ingredients, dietary matches, and incomplete ingredient data"
              active
            />
            <Separator />
            <ReadinessItem
              label="Authentication"
              value={backendReady ? "Magic link enabled" : "Add Supabase env vars to enable magic links"}
              active={backendReady}
            />
            <Separator />
            <ReadinessItem
              label="Customizations"
              value={backendReady && user ? "Persisting SafeBite checks to Postgres" : "Demo customization flow available"}
              active={backendReady && Boolean(user)}
            />
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <HealthProfileForm />
        </div>
      </div>
    </section>
  );
}

function ReadinessItem({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div className="flex gap-3">
      <div className={`mt-1 flex size-8 items-center justify-center rounded-full ${active ? "bg-hofo-basil text-hofo-green" : "bg-muted text-muted-foreground"}`}>
        <ShieldCheck aria-hidden="true" className="size-4" />
      </div>
      <div>
        <p className="font-bold">{label}</p>
        <p className="text-sm leading-6 text-muted-foreground">{value}</p>
      </div>
    </div>
  );
}
