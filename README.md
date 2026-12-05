# DRIP CHECK NAIJA

Your style. Your city. Your crown.

This is a browser-first React + TypeScript fashion-game foundation. It runs without credentials in local demo mode, with persistent local outfit presets. An optional Supabase integration provides email authentication and owner-scoped profiles, avatars, catalogue, inventory reads and outfits.

## What works now

- Mobile-first navigation, dashboard, Studio, Battles, Wardrobe, Profile and Drip City
- Studio with v9 rigged male/female GLB avatars, mouse/touch orbit, smooth view tabs, idle animations and material-based skin, hair, top, bottom and shoe colours; full outfit catalog remains available
- Fashion Mall with Studio-category filters, item search, newest/price sorting, cloud ownership states, and a reversible preview on the current avatar
- Player Inventory with verified cloud-owned items, category/search filters, equip and unequip actions wired to the persistent local Studio look
- Separate femme and masc configurations, front/side/back views and four facial expressions
- Item metadata with compatibility rules; changing an item changes only that layer
- Reset, randomize, named outfit save/load/rename/delete, separated by character and persisted in local storage
- Optional Supabase email sign-up/sign-in, confirmation messaging, session restoration and sign-out
- Owner-scoped cloud profile/avatar/outfits, public active catalogue reads and owner-only inventory reads
- Explicit per-outfit local-to-cloud sync; local outfits are not silently imported or discarded
- Demo battle entry state plus one-vote UI state; the player entry cannot be voted for
- Phaser Drip City map with camera-follow movement, keyboard/touch controls, location rooms, and clearly labelled Nigerian fashion destinations
- Optional authenticated Supabase Presence and movement Broadcast with remote-avatar interpolation
- Persisted location chat, player blocking/muting/reporting, reconnect status, and demo fallback
- Public player discovery/search, privacy-curated public profiles, authenticated follows, and a public outfit showcase with authenticated likes
- Owner-controlled public avatar sharing; private cloud avatars and saved outfits stay private until explicitly shared
- Supabase migrations, seed catalog, RLS baseline, social RPCs and documented trust boundaries
- Progression page with server-authoritative levels, daily/weekly missions, Africa/Lagos streak boundaries, achievements, mission XP claims, recent XP history and a bounded live leaderboard

## Run

Requirements: Node.js 20.19+ or 22.12+ and npm.

1. Run npm install.
2. Run npm run dev.
3. Open the URL printed by Vite.

For production, run npm run build then npm run preview.

Copy `.env.example` to `.env.local` only when connecting Supabase. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the project URL and an anon/publishable key. Restart Vite after changing them. The app rejects service-role/secret keys; never expose them in Vite variables.

## Important boundaries

The app stays usable without Supabase credentials. Browser storage is intentionally not authoritative. Currency, ownership grants, purchases, battle submissions, votes, rewards and final scoring must be implemented via trusted server-side handlers/RPCs. RLS protects the cloud data; see [docs/BACKEND_SECURITY.md](./docs/BACKEND_SECURITY.md). Drip City's schema, social security, demo behavior, controls, and multiplayer limitations are documented in [docs/DRIP_CITY.md](./docs/DRIP_CITY.md).

Without valid Supabase settings, Drip City remains explorable as a single-player demo with clearly labelled sample locations, players, and outfits; social interactions are disabled. The Mall uses the local sample catalogue for temporary try-ons and the Inventory clearly reports demo mode with no permanently owned items. Local Studio looks and saved outfits remain available. With Supabase configured, Drip City reads curated public profiles/showcases and uses authenticated database functions for follows, likes, and publishing. The database must have all migrations and the optional seed applied as described in [docs/SUPABASE_SETUP.md](./docs/SUPABASE_SETUP.md).

Purchases are intentionally disabled. This project has no verified server-side purchase endpoint, wallet validation, or atomic inventory grant; catalogue prices are display data only. The browser never deducts currency or inserts into `player_inventory`, and no wallet balance is shown as real.

Apply the ordered migrations, configure Auth, and test the RLS policies before using a connected project. Setup, confirmation redirects, RLS verification and current connectivity status are documented in [docs/SUPABASE_SETUP.md](./docs/SUPABASE_SETUP.md). This repository has not been linked to a Supabase project and no remote migrations have been applied.

The Studio's real 3D characters are exported from `src/avatars/avatars_upgrade_v9.blend` to `public/assets/avatars/male.glb` and `public/assets/avatars/female.glb`. Replace those exports to update the game; preserve or update the documented material and expression-mesh names. Other screens retain the existing vector previews, and a labelled vector fallback appears if a GLB cannot load. See docs/ASSET_PIPELINE.md.

## Deployment

Deploy the generated dist directory to Cloudflare Pages, Netlify, or another static host. Add a separate trusted API/server runtime before enabling economic or competitive gameplay. Apply `supabase/migrations` and `supabase/seed.sql` through the Supabase CLI or dashboard first.

## Known limitations / next work

- Auth and cloud reads/writes require public Supabase URL/key values and the migrations/seed to be applied.
- Battle voting, wallet values and submissions are demo-only UI states; trusted operations are not yet implemented.
- Live multiplayer and chat are available only after migrations are applied and two-account testing confirms Presence, Broadcast, room isolation, persistence, and moderation. Private channel authorization remains a release blocker until configured.
- Follow/showcase database functions require the new social migration to be applied. Paid items require a verified inventory grant before publication; client-side purchase/grant paths remain disabled.
- The browser catalogue is free/demo content. Inventory grants and item ownership checks for paid/locked content are not implemented.
