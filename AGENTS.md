# Cemal Tarhan app – project rules

- The app talks only to the website API (`https://cemaltarhan.com/api/app/catalog` and `/api/app/orders`). Never embed Supabase or other database keys. Why: the website server validates orders and locks prices and stock.
- App totals are previews; the server recomputes prices, stock, shipping, cart discount and the cash-on-delivery fee. Keep the formulas identical to the site (`shipping.ts`, `order.ts`). Why: customers must never see a different total than they pay.
- Each checkout attempt sends a stable `checkoutKey` (UUID) so retries never create duplicate orders.
- Only categories that have products are shown (server sends `categoryPaths`).
- Contract texts in `src/data/legal.ts` mirror the website checkout; keep them in sync with the site repo.
- Authorship is credited only to MBD Sanal Manajerlik ve Reklamcılık Anonim Şirketi; never present a builder tool or AI as the author.
- Account features, server favorites, stock alerts, push notifications and barcode search depend on backend work described in `docs/lovable-backend.md`; database changes are made in Lovable, not by hand.
- Design: black and white brand, BrandMark monogram icons in `assets/`, generous spacing, haptic feedback on key actions, Turkish copy throughout.
- Do not use expo-router `<Link asChild>` around Pressables with array or function styles (expo-router's Slot throws). Navigate with `router.push` from `onPress` instead.
