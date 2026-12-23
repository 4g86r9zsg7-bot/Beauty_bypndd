# Supabase schema snapshot procedure

Project: `beauty_bypnd`  
Project ref: `aiuraeivdfihnialarfz`  
Region: `eu-north-1`

## Important status

This file is a procedure, **not a database backup**. The Supabase connector can inspect the live schema and generate TypeScript types, but it does not provide a complete SQL schema dump artifact. Do not treat the inventory from the connector as a restorable snapshot.

The migration ledger and the repository migration history are not fully aligned. In particular, older migrations recorded in the live database are missing from the currently available Git migration history. Do not reset the database, run `supabase db push`, or attempt to replay the repository migrations against production until the drift has been reconciled.

## Create a real schema-only export

Run this from a trusted local terminal with the Supabase CLI installed and a database connection string for this project. Keep the connection string private; never commit it or paste it into chat.

```bash
mkdir -p supabase
supabase db dump --db-url "$SUPABASE_DB_URL" --schema public,private --file supabase/schema.sql
```

Then review the output for application-owned objects and confirm it includes the tables, views, functions, triggers, policies, indexes, constraints, sequences, grants, and enum types needed by the application. Supabase-managed schemas and platform-managed objects may require separate handling; do not assume this file alone is a full platform backup.

## Capture generated application types

With the Supabase CLI authenticated to the correct project:

```bash
supabase gen types typescript --project-id aiuraeivdfihnialarfz --schema public,private > src/types/database.types.ts
```

Check the actual destination path against this repository before writing the generated types, and review the diff before committing.

## Safe verification checklist

- [ ] Confirm the project ref is `aiuraeivdfihnialarfz`.
- [ ] Export schema only; do not export customer/order data into Git.
- [ ] Inspect the SQL file for secrets or environment-specific values before committing.
- [ ] Compare the exported objects with the live database and the migration ledger.
- [ ] Keep production data untouched.
- [ ] Reconstruct missing historical migrations from verified source history where possible; never invent SQL to fill gaps.
- [ ] Test a fresh restore in a separate disposable database before considering migration history repaired.

## Live database observations (2026-12-23)

- Supabase project status was reported healthy.
- The live migration ledger contained 22 entries after the secure order-email lookup reconciliation.
- The current repository migration history does not contain all older migrations recorded by the live database.
- Table inventory and TypeScript type generation were available through the connected Supabase tools.
- Security lint reports warnings for callable `SECURITY DEFINER` functions and disabled leaked-password protection. These require function-by-function review; do not revoke grants indiscriminately because public checkout, order tracking, reviews, favorites, and notifications may intentionally use RPC functions.

This document deliberately does not claim that a full SQL dump has been created.
