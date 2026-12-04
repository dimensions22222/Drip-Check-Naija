Act as the release engineer responsible for safely preparing DRIP CHECK NAIJA for private beta.

CURRENT STATUS:
- Realtime security corrections implemented.
- Eight automated tests passing.
- Typecheck, build, and git diff --check passing.
- Corrected migration is policies-only.
- Migration has NOT been applied.
- Configured project reference: `fmfhadxoqhixcaqpkgos`.
- Supabase dashboard screenshot shows project `projectx`, branch `main`, marked PRODUCTION.
- The environment must be positively identified before any database operation.

TASK: NON-PRODUCTION ENVIRONMENT VERIFICATION.

1. Inspect repository configuration and documentation to identify:
   - Configured Supabase project reference.
   - Which environment the project is intended to represent.
   - Whether separate staging and production references exist.
   - Whether deployment documentation identifies the correct staging target.

2. Never display API keys, passwords, access tokens, service-role keys, or other secrets.

3. Do not assume that a project is staging because its documentation calls it staging.

4. Do not connect to, modify, or execute SQL against any Supabase project.

5. Do not change environment variables or replace project references.

6. Prepare a manual verification checklist for the project administrator:
   - Confirm the exact Supabase project reference.
   - Confirm the project name and organization.
   - Confirm whether the selected branch is production or non-production.
   - Confirm that the project is explicitly approved for staging/private-beta testing.
   - Confirm that the application URL and publishable key belong to that same project without displaying their values.
   - Confirm that production and staging are not being confused.

7. Inspect the corrected migration and preflight report:
   - `supabase/migrations/202611250001_drip_city_realtime_authorization.sql`
   - `docs/REALTIME_MIGRATION_PREFLIGHT.md`

8. Confirm that the corrected migration contains only the intended policy changes and identify any remaining live-database checks.

9. Prepare the exact next steps after an administrator confirms the non-production target:
   - Inspect existing `realtime.messages` policies.
   - Review any conflicting permissive policies.
   - Disable public Realtime access as required.
   - Apply the reviewed migration through the appropriate owner-level workflow.
   - Verify migration history and policy installation.
   - Run two-account multiplayer acceptance tests.

10. Keep the application runnable. Do not make unrelated changes.

FINAL REPORT:
A. What the repository configuration indicates.
B. Whether a staging project is positively identified.
C. What the administrator must confirm.
D. Whether the corrected SQL is ready for staging review.
E. Exact steps to resume after confirmation.
F. Explicit confirmation that no database was modified.

If the staging environment cannot be positively identified, STOP. Do not attempt to guess or select another project.


qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq