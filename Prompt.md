Act as a senior Supabase Realtime and PostgreSQL security engineer.

Implement the necessary corrections identified in the latest security review of DRIP CHECK NAIJA.

Main files:
- `DripCity.tsx`
- `realtimeSecurity.ts`
- `supabase/migrations/202611250001_drip_city_realtime_authorization.sql`
- Relevant Realtime tests.

OBJECTIVES

1. Fix the chat Broadcast payload mismatch.
   - Inspect the actual chat sender and receiver code.
   - Ensure the authenticated sender's public ID is included consistently.
   - Preserve senderPublicId if existing code needs it.
   - Ensure clients cannot impersonate another player's public ID.

2. Tighten Realtime Broadcast authorization.
   - Inspect the actual database payload structure Supabase Realtime uses for Broadcast and Presence.
   - Do not assume the payload is top-level without verifying the structure.
   - Validate the sender identity against the authenticated player's database profile.
   - Restrict permitted events to the actual supported movement and chat events.
   - Prevent arbitrary authenticated users from using an authorized room topic to send unrelated or malicious events.
   - Keep Presence authorization compatible with channel.track().
   - Do not break legitimate movement or chat functionality.

3. Correct database privileges.
   Review the migration's final privilege statements.
   Ensure PUBLIC and anon do not inherit access unintentionally.
   Remove existing authenticated privileges before granting only the required SELECT and INSERT privileges.
   Do not grant UPDATE, DELETE, or broad privileges.

4. Review existing policies.
   - Check all repository migrations for policies on realtime.messages.
   - Do not blindly remove policies that may serve other application features.
   - Document any policy that needs manual review against the actual staging database.
   - Remember that permissive PostgreSQL policies can combine to weaken restrictions.

5. Preserve private channels.
   - Keep all six approved Drip City room topics.
   - Keep private: true in the client.
   - Do not enable public access.
   - Do not modify city_chat_messages RLS unnecessarily.
   - Preserve blocking, muting, reporting, and room isolation.

6. Add automated tests for:
   - Valid movement Broadcast.
   - Valid chat Broadcast.
   - Valid Presence tracking.
   - Missing public ID.
   - Impersonated public ID.
   - Unsupported Broadcast event.
   - Invalid room topic.
   - Unauthenticated access.
   - Profile-less authenticated user.

7. Update:
   - STAGING_ACCEPTANCE_TESTS.md
   - STAGING_SECURITY_RESULTS.md
   - PRIVATE_BETA_READINESS.md

IMPORTANT SAFETY RULES:
- Do not execute SQL against Supabase.
- Do not apply migrations.
- Do not attempt to bypass database ownership restrictions.
- Do not disable security checks to make tests pass.
- Do not claim live authorization is verified.
- Do not invent successful staging test results.
- Preserve unrelated functionality.

Before editing, explain the proposed changes briefly. Then implement the smallest secure corrections.

Run:
- npm test
- npm run typecheck
- npm run build
- git diff --check

FINAL REPORT:
1. Files changed.
2. Exact SQL migration changes.
3. Exact chat payload changes.
4. Broadcast event restrictions.
5. Security tests and results.
6. Build and typecheck results.
7. Anything still requiring owner-level Supabase SQL Editor access.
8. Remaining manual staging tests.
9. Updated beta readiness status.






sssssssssssssssssssssssssssssssssss


sssssss