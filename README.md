# SafeBite MVP

![SafeBite cover](./public/safebite-cover.svg)

SafeBite helps people personalize food around allergies, health needs, and ingredient preferences before adding an item to cart.

The core demo flow is:

```text
Browse menu -> Add -> Personalize -> Safety Check -> Confirm -> Customized cart item
```

## Stack

- Next.js App Router
- Tailwind CSS
- shadcn/ui-style reusable components
- Supabase Auth and Postgres integration
- Mock data fallback for local demos without Supabase credentials

## MVP Features

- Safety badges on menu cards: Looks Safe, Needs Review, High Risk, Verify Before Ordering
- Local health profile for allergies, avoid-list ingredients, dietary preferences, spice preference, and health-conscious choices
- SafeBite personalization modal triggered by every Add button
- Ingredient review/removal, add-ons, variants, spice selector, kitchen notes, and allergy notes
- Simple safety engine:
  - Allergy match -> High Risk
  - Avoid-list match -> Needs Review
  - Missing or partial ingredient data -> Verify Before Ordering
  - No risky matches and preference fit -> Looks Safe
- Cart lines preserve customizations and SafeBite status
- Supabase schema includes allergy, preference, ingredient, customization, and safety-check tables

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Supabase Setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
4. Configure Auth email redirect URL to `http://localhost:3000/auth/callback`.

Without those variables, SafeBite runs in demo mode with mock restaurants, menu items, health profile, cart customizations, and customization history.

## Future Integrations

The current data layer uses mock data first. A future Swiggy MCP or restaurant/food API integration can map provider menu items into the existing SafeBite ingredient, allergen, variant, add-on, and safety-check structures.

## Product Docs

See `docs/product-blueprint.md` for the PRD, sitemap, user flows, component list, database schema, and MVP feature scope.
