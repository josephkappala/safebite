# SafeBite MVP Product Blueprint

## Product Definition

SafeBite is an allergy-aware and health-conscious food personalization MVP. It is not a generic delivery clone. The product’s core promise is helping users inspect ingredients, spot risk, customize a dish, and confirm safety context before a customized item reaches the cart.

Core flow:

```text
Browse menu -> Click Add -> SafeBite Personalization Modal -> Safety Check -> Confirm -> Cart
```

## PRD

### Problem

People with allergies, avoid-list ingredients, dietary preferences, or health goals often cannot trust a standard menu card. They need ingredient transparency, removable ingredients, clear allergen warnings, and a way to communicate kitchen notes before ordering.

### Goals

- Make personalization mandatory before a menu item is added to cart.
- Let users save allergies, ingredients to avoid, dietary preferences, spice preference, and health-conscious choices.
- Evaluate each item against the saved health profile.
- Show visible safety badges before the user opens the modal.
- Preserve all customization details in cart and orders.
- Keep the app deployable with mock data first and Supabase-ready persistence.

### Non-Goals

- Live delivery tracking.
- Payment processing.
- Coupons, wallets, or marketplace growth loops.
- Medical certainty. SafeBite provides decision support, not medical or restaurant certification.

### Disclaimer

“SafeBite helps personalize food choices, but users should verify allergy and dietary safety with the restaurant before ordering.”

## Safety Engine

Statuses:

- Looks Safe: no allergy or avoid-list matches, and the dish aligns with at least one dietary preference or has no detected risk.
- Needs Review: the item contains a user avoid-list ingredient or selected options conflict with spice/health preferences.
- High Risk: the item contains an ingredient or allergen matching the user’s allergy list.
- Verify Before Ordering: ingredient data is missing or partial.

Current MVP logic lives in `lib/safety.ts`.

## Sitemap

- `/` - SafeBite dashboard/menu with safety badges and Add -> Personalize flow.
- `/menu/[slug]` - dish detail and personalization entry.
- `/cart` - customized cart items, safety status, removals, add-ons, variants, spice, notes, and disclaimer.
- `/auth` - Supabase email magic-link auth.
- `/auth/callback` - Supabase auth callback.
- `/orders` - demo/customization history.
- `/profile` - account status and SafeBite health profile settings.

## User Flows

### Main MVP Demo

1. User opens `/`.
2. User sees menu cards with SafeBite safety badges.
3. User clicks Add.
4. SafeBite Personalization Modal opens.
5. User reviews ingredients, allergens, dietary tags, warnings, variants, add-ons, and spice.
6. User removes risky ingredients or adds kitchen/allergy notes.
7. SafeBite recalculates safety status.
8. User confirms customization.
9. Customized item appears in cart with selected removals, add-ons, variant, spice level, notes, and safety status.

### Health Profile Setup

1. User opens `/profile`.
2. User selects allergies, ingredients to avoid, dietary preferences, spice preference, and health goals.
3. Profile is saved locally for mock mode.
4. Menu badges and modal risk warnings update against that profile.

## Component List

- `HealthProfileProvider` - local health profile state and persistence.
- `HealthProfileForm` - profile settings UI for allergies/preferences.
- `DishSafetyBadge` - card-level user-profile safety badge.
- `SafetyStatusBadge` - reusable status badge.
- `PersonalizeMealDialog` - core MVP modal for ingredients, allergens, add-ons, variants, spice, notes, and SafeBite status.
- `CartProvider` - customized cart line persistence.
- `CartPageClient` - customized cart review and disclaimer.
- `DishCard`, `CatalogBrowser`, `SiteHeader`, `SiteFooter`, `AuthForm`, `OrdersClient`.

## Database Schema

Existing tables retained where possible:

- `profiles`
- `chefs`
- `categories`
- `dishes`
- `orders`
- `order_items`
- `favorites`

SafeBite additions:

- `allergies`
- `user_allergies`
- `dietary_preferences`
- `user_dietary_preferences`
- `ingredients`
- `menu_item_ingredients`
- `menu_item_variants`
- `menu_item_addons`
- `cart_item_customizations`
- `safety_checks`

Updated fields:

- `dishes`: `allergens`, `possible_allergens`, `dietary_tags`, `removable_ingredients`, `health_notes`, `spice_levels`, `ingredient_data_status`
- `order_items`: `selected_ingredients`, `removed_ingredients`, `selected_addons`, `variant_name`, `spice_level`, `safety_status`, `safety_summary`, `matched_allergens`, `matched_avoid_ingredients`, `special_instructions`, `allergy_notes`

Executable SQL lives in `supabase/schema.sql`.

## MVP Scope

Included:

- SafeBite branding and allergy-aware product positioning.
- Health profile setup.
- Safety badges on menu cards.
- Add -> Personalize -> Safety Check -> Confirm flow.
- Ingredient removals, variants, add-ons, spice level, kitchen notes, and allergy notes.
- Customized cart line display.
- Mock data with allergens such as nuts, dairy, gluten, egg, sesame, and soy.
- Supabase schema ready for persistence.

Deferred:

- Payment processing.
- Live delivery tracking.
- Restaurant admin tools.
- Certified kitchen verification workflow.
- Real-time cross-contact guarantees.
- Full Swiggy MCP or food API integration.
