import { AuthForm } from "@/components/auth/auth-form";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export default function AuthPage() {
  const hasBackend = hasSupabaseEnv();

  return (
    <section className="container grid min-h-[68vh] gap-10 py-12 lg:grid-cols-[1fr_0.85fr] lg:items-center">
      <div>
        <p className="text-sm font-bold uppercase tracking-normal text-primary">SafeBite account</p>
        <h1 className="mt-2 max-w-2xl text-5xl font-black leading-tight tracking-normal">Your health profile, saved safely.</h1>
        <p className="mt-4 max-w-xl text-lg leading-8 text-muted-foreground">
          Sign in with email to sync allergies, avoid-list ingredients, dietary preferences, and customized cart choices.
        </p>
      </div>
      <AuthForm hasBackend={hasBackend} />
    </section>
  );
}
