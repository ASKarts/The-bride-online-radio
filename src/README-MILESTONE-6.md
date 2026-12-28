# Milestone 6 — Ministry member features

## Scope
Events, prayer requests and community submissions are backed by Supabase tables and row-level security. Public events and approved community posts are readable according to their policies. Prayer requests are private to the requester and authorized prayer team.

## Important
A screen is not considered complete merely because it renders. Verify that its UI uses the live Supabase data path, displays empty states when no real content exists, and reports network or permission failures clearly. No sample events, prayer testimonies or community posts are seeded.

## Database
The schema and policies are defined in `supabase/schema.sql` for new projects and versioned migrations for existing projects. Apply migrations to existing databases; do not overwrite a live database with a bootstrap schema.

## Verification
Test with one ordinary member and one authorized staff account. Confirm ordinary members cannot read other members' private prayer requests or moderate community posts.
