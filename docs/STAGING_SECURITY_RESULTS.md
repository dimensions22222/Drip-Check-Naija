# Staging Security Results

> **Current preflight blocker (2026-12-01):** This document previously treated
> `projectx` as staging. The supplied dashboard evidence instead marks
> `projectx` / `main` as **PRODUCTION**. The local project reference
> `fmfhadxoqhixcaqpkgos` does not itself prove an environment is
> non-production. No SQL may be run until an authorized administrator resolves
> the discrepancy. See
> [Realtime Migration Preflight](./REALTIME_MIGRATION_PREFLIGHT.md).

## Overall status

**CURRENT STATUS: BLOCKED — ENVIRONMENT IDENTITY NOT CONFIRMED.**

**SECURITY FIXES IMPLEMENTED — TESTING REQUIRED**

Static repository review and read-only staging checks passed only for configuration shape and database publication. Live authenticated RLS and realtime authorization tests were not possible in this pass.

No secrets or test credentials are recorded here.

## Confirmed configuration result

| Area | Result | Status |
|---|---|---|
| Project identity | Local configuration: `fmfhadxoqhixcaqpkgos`; documentation: `projectx` described as staging; supplied dashboard: `projectx` / `main` marked PRODUCTION | BLOCKED |
| Project status | `ACTIVE_HEALTHY` | PASS |
| Project URL | Local configuration resolves to `fmfhadxoqhixcaqpkgos`; environment classification is unresolved | BLOCKED |
| Browser key | Publishable key format; no secret key | PASS |
| Key exact match | Dashboard publishable key differed in case from `.env.local`; corrected | PASS after fix |
| Realtime publication | `public.city_chat_messages` is in `supabase_realtime` | PASS |
| Private Realtime migration record | Migration `202611250001_drip_city_realtime_authorization` absent | FAIL / NOT APPLIED |
| `realtime.messages` policies | No matching Drip City policies found | FAIL / NOT APPLIED |
| Browser entry point | Local app loaded; no live session | PASS for HTTP/UI, NOT TESTED for Auth |

## Security findings

### Realtime channels require a corrected policy-only migration

- **Severity:** Release blocker
- **Result:** SECURITY FIXES IMPLEMENTED — TESTING REQUIRED
- **Evidence:** Drip City requests `private: true` and the repository policy allowlists protected room topics. The prior migration also attempted to alter the managed `realtime.messages` table; current Supabase guidance says that operation fails for a non-owner and aborts policy creation.
- **Impact:** Direct SDK users may attempt to subscribe or broadcast on known room topic names if channel access is not otherwise restricted.
- **Fix applied:** The corrected `202611250001_drip_city_realtime_authorization.sql` uses supported RLS policies only. It restricts Broadcast events to `position` and `chat`, requires a matching public ID, and has no unsupported table ownership/privilege operations.
- **Required action:** After target confirmation, use the approved project `postgres` migration workflow, inspect for unrelated existing Realtime policies, then disable public Realtime access in project settings.

## Supabase security advisor

The live security advisor reported 14 signed-in `SECURITY DEFINER` function findings. These functions are part of the trusted progression, social, chat, moderation, and avatar RPC design. They remain warnings until live RPC behavior and function privilege boundaries are verified; they are not treated as confirmed vulnerabilities.

### Chat and moderation SQL exists but is untested live

- **Severity:** High until verified
- **Result:** NOT TESTED
- **Evidence:** The migration defines authenticated RLS policies and security-definer moderation/chat functions, including room validation and rate limiting.
- **Required verification:** Use separate browser sessions and attempt direct inserts/updates/deletes, unauthorized RPC calls, blocked/muted reads, and report modification.

### Direct profile and data writes

- **Severity:** High until verified
- **Result:** NOT TESTED
- **Evidence:** Repository and migration files contain owner-scoped policies and revoke/grant boundaries. SQL existence alone does not prove the public browser behavior.
- **Required verification:** Attempt reads and writes with two authenticated sessions, including private outfits, private avatars, inventory, profile XP/level, follows, likes, showcases, and reports.

## Manual authorization checks

Run these checks with real staging accounts only:

1. In an anonymous browser, open DevTools and attempt `supabase.channel('drip-city:<valid-room>').subscribe()` after the app has loaded. It must not receive presence or movement.
2. With Account A, attempt to subscribe to room B while room B is not the active room. It must not receive room B movement or chat.
3. With Account A, attempt to send a movement/broadcast payload whose `publicId` belongs to Account B. The server or application must reject or ignore it.
4. With Account A, direct-insert a `city_chat_messages` row and verify it is denied.
5. With Account B, update or delete Account A's outfit, avatar, inventory row, chat row, or report and verify denial.
6. With Account A, attempt to raise its `xp` or `level` through a direct table update and verify denial.
7. Test blocked/muted behavior in both directions.

## Remaining dashboard configuration

Configure in the `projectx` dashboard:

- Add `http://localhost:5173/**` to Auth redirect URLs.
- Set the Site URL to `http://localhost:5173` for local testing.
- Add each approved deployment origin with `/**`.
- Verify email provider and confirmation policy.
- Add and test server-side private Realtime channel authorization.
- Do not add service-role keys to Vite variables or `.env.local`.

## Private beta readiness

**SECURITY FIXES IMPLEMENTED — TESTING REQUIRED**
