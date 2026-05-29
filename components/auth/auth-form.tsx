"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function AuthForm({ hasBackend }: { hasBackend: boolean }) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleMagicLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasBackend) {
      toast.error("Supabase keys are needed for email sign in");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo
        }
      });

      if (error) {
        throw error;
      }

      toast.success("Check your email for the SafeBite sign-in link");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send sign-in link");
    } finally {
      setIsSubmitting(false);
    }
  }

  function continueDemo() {
    window.localStorage.setItem("safebite-demo-user", "true");
    toast.success("Demo session started");
    router.push("/");
  }

  return (
    <Card className="w-full max-w-md bg-white">
      <CardHeader>
        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-hofo-basil text-hofo-green">
          <Mail aria-hidden="true" className="size-5" />
        </div>
        <CardTitle className="text-2xl font-black">Sign in to SafeBite</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <form className="grid gap-4" onSubmit={handleMagicLink}>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </div>
          <Button type="submit" size="lg" disabled={isSubmitting || !hasBackend}>
            {isSubmitting ? "Sending..." : "Send magic link"}
          </Button>
        </form>

        <div className="grid gap-3 rounded-lg border bg-muted/50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Sparkles aria-hidden="true" className="size-4 text-primary" />
            Local demo
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            Use the sample catalog and cart without Supabase credentials.
          </p>
          <Button type="button" variant="outline" onClick={continueDemo}>
            Continue demo
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
