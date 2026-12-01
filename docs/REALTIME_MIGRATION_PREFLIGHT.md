# Realtime Migration Preflight

Status: **BLOCKED — NON-PRODUCTION TARGET NOT POSITIVELY IDENTIFIED**

Reviewed on 2026-12-01. This is a repository-only review. No SQL was run, no
migration was applied, and no live multiplayer authorization is claimed.

## Environment identity

The local `.env.local` Supabase URL resolves to project reference
`fmfhadxoqhixcaqpkgos`. Repository documents call that project `projectx` and
describe it as staging. The supplied dashboard evidence identifies `projectx`,
branch `main`, with a **PRODUCTION** badge. A project reference and a
documentation label do not establish that an environment is non-production.

Do not run this migration against that project until an authorized project
administrator confirms, from the dashboard's project and branch details, that
the exact reference is a disposable or approved non-production environment.
Keys and other credentials are intentionally not recorded here.

## Repository review

- `DripCity.tsx` uses only `drip-city:<approved-room>` topics, configures every
  channel as `private: true`, tracks Presence with `publicId`, and sends
  `publicId` in both `position` and `chat` Broadcast payloads. Chat retains
  `senderPublicId` for the receiving client.
- `realtimeSecurity.ts` allowlists the same six room IDs and the only two
  Broadcast events, `position` and `chat`.
- The policy migration uses the same topics, requires an authenticated
  `player_profiles` row for receive/send, allows Presence, limits Broadcast to
  those two events, and compares `payload.publicId` with the profile's
  `public_id`.
- No other repository migration creates a policy on `realtime.messages`.
  Other RLS policies and grants concern public application tables, views, and
  trusted RPCs, not private Realtime channels.

Supabase documents that RLS is already enabled on its managed
`realtime.messages` table. An `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`
requires ownership and aborts a migration before later policy creation. The
corrected migration contains only supported policies; it does not alter the
managed table or grant/revoke its table privileges.

## Manual steps after target confirmation

1. Confirm the project reference, branch, environment classification, and that
   no production data is in scope.
2. Inspect existing `realtime.messages` policies for unrelated features.
   PostgreSQL permissive policies combine with `OR`; do not overwrite a policy
   belonging to another feature.
3. Disable **Allow public access to channels** in Realtime Settings.
4. Apply `202611250001_drip_city_realtime_authorization.sql` via the approved
   migration workflow or dashboard SQL editor as the project `postgres` role.
5. Verify both named policies exist and run two-account tests in separate
   authenticated browser profiles.

The policy statements do not require table ownership when run as the project
`postgres` role; Supabase permits policy management on its managed Realtime
table. Changing table settings or table privileges requires ownership and is
intentionally excluded. The actual role, existing policies, Realtime setting,
migration history, and policy evaluation require live verification.

## Two-account acceptance tests

- Join the same approved room and confirm reciprocal Presence.
- Move each player and confirm the other receives only the matching position.
- Send chat in the same room; confirm persistence, Broadcast delivery, and the
  correct `senderPublicId`.
- Change one player to a different room and confirm isolation.
- Attempt anonymous/profile-less joins, an unsupported event, and another
  account's `publicId`; each must be denied or ignored.
- Refresh/reconnect and sign out; confirm stale channels and Presence are gone.

Private beta remains blocked until target confirmation, policy application,
live authorization verification, and these tests have recorded evidence.
