Act as a senior Supabase PostgreSQL security engineer.

I need a thorough pre-deployment security review of this migration:

`supabase/migrations/202611250001_drip_city_realtime_authorization.sql`

Here is the migration:

```sql
-- Authorize private Drip City Presence and Broadcast channels.
-- All protected room topics require an authenticated player profile.

alter table realtime.messages enable row level security;

drop policy if exists "drip city authenticated receive realtime" on realtime.messages;
drop policy if exists "drip city authenticated send realtime" on realtime.messages;

create policy "drip city authenticated receive realtime"
on realtime.messages
for select
to authenticated
using (
  realtime.topic() in (
    'drip-city:lagos-fashion-district',
    'drip-city:mainland-hangout',
    'drip-city:island-style-avenue',
    'drip-city:campus-plaza',
    'drip-city:naija-market',
    'drip-city:rooftop-lounge'
  )
  and realtime.messages.extension in ('broadcast', 'presence')
  and exists (
    select 1
    from public.player_profiles profile
    where profile.user_id = (select auth.uid())
  )
);

create policy "drip city authenticated send realtime"
on realtime.messages
for insert
to authenticated
with check (
  realtime.topic() in (
    'drip-city:lagos-fashion-district',
    'drip-city:mainland-hangout',
    'drip-city:island-style-avenue',
    'drip-city:campus-plaza',
    'drip-city:naija-market',
    'drip-city:rooftop-lounge'
  )
  and realtime.messages.extension in ('broadcast', 'presence')
  and exists (
    select 1
    from public.player_profiles profile
    where profile.user_id = (select auth.uid())
      and profile.public_id::text = realtime.messages.payload->>'publicId'
  )
);

revoke all on realtime.messages from anon;
grant select, insert on realtime.messages to authenticated;
```

Review requirements:

1. Inspect `DripCity.tsx`, `realtimeSecurity.ts`, `PhaserWorld.tsx`, and all Realtime-related code.
2. Verify every actual room topic exactly matches the six topics in the migration.
3. Inspect actual Presence and Broadcast payload structures. Confirm that `payload->>'publicId'` is genuinely present at the top level for every authorized INSERT.
4. Check whether Presence events use the same payload validation assumptions as Broadcast events.
5. Verify that authenticated players without a `player_profiles` row are denied.
6. Verify that one authenticated player cannot send a payload claiming another player's `publicId`.
7. Check whether `realtime.messages` already has other policies, grants, or security requirements that this migration could break.
8. Check Supabase's supported Realtime authorization policy requirements, including whether the proposed SELECT and INSERT grants are appropriate.
9. Check that private channel configuration is enabled in the client and that the server enforces authorization.
10. Verify that chat messages remain protected by their existing database policies and are not accidentally exposed by this migration.
11. Check migration idempotency and compatibility with the currently deployed staging schema.

SECURITY RULES:
- Do not execute SQL.
- Do not connect to or modify the staging database.
- Do not weaken RLS or introduce public access.
- Do not grant broad privileges to bypass ownership errors.
- Do not claim that live authorization has been tested.
- Do not change files until you explain the problems and proposed corrections.

Return:
- PASS / FAIL for each review requirement.
- Any exact mismatch between frontend payloads and SQL policy conditions.
- Any security vulnerabilities.
- Whether the migration is safe to apply through the Supabase SQL Editor.
- Exact recommended SQL corrections, if required.
- Whether additional tests are needed.

Keep the application runnable and preserve all existing functionality.