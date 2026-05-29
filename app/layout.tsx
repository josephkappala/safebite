import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

import "./globals.css";

import { CartProvider } from "@/components/cart/cart-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { HealthProfileProvider } from "@/components/profile/health-profile-provider";
import { getCurrentUser } from "@/lib/data";

export const metadata: Metadata = {
  title: "SafeBite | Allergy-aware food personalization",
  description: "Personalize food around allergies, health needs, and ingredient preferences before adding to cart."
};

export default async function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <HealthProfileProvider>
          <CartProvider>
            <SiteHeader user={user} />
            <main>{children}</main>
            <SiteFooter />
            <Toaster richColors position="top-center" />
          </CartProvider>
        </HealthProfileProvider>
      </body>
    </html>
  );
}
