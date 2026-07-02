---
name: QQCatalyst Renewal Workflows
description: How the QQCatalyst-style renewal actions (mark as renewed, create future policy, retention reminders) work in the InsureTrac renewals system.
---

## Workflow Actions

Three QQCatalyst-style actions are wired into the Renewals page:

1. **Mark as Renewed** (`markAsRenewed` in `app/actions/renewal-actions.ts`)
   - Sets `status = 'renewed'`, records `date_renewal_sent`, optionally saves `renewal_premium` and `renewal_commission`.
   - Preserves historical data (expiring premium, carrier, etc.) in the original row.
   - Appears as a green "Renewed" button on each **pending** row.

2. **Create Future Policy** (`createFuturePolicy` in `app/actions/renewal-actions.ts`)
   - Copies the existing renewal into a new row with a future effective/expiration date.
   - Sets `status = 'pending'` and `is_future_policy = true`.
   - Prompts the user for effective and expiration dates via `window.prompt`.
   - Appears as an indigo "Future" button on each **pending** row.

3. **Retention Reminders** (`getRetentionReminders` / `updateRetentionReminders`)
   - Tracks 60/30/15-day touchpoints before expiration via `reminder_60_day_sent`, `reminder_30_day_sent`, `reminder_15_day_sent`.
   - `getRetentionReminders` returns pending renewals expiring within 60 days with unsent checkpoints flagged.
   - Not yet exposed as a visible UI widget — available for a reminders dashboard or scheduled job.

## Database Columns

Run via `executeSql` migration in `supabase_migrations/add_renewal_workflow_columns.sql`:
- `reminder_60_day_sent BOOLEAN DEFAULT FALSE`
- `reminder_30_day_sent BOOLEAN DEFAULT FALSE`
- `reminder_15_day_sent BOOLEAN DEFAULT FALSE`
- `next_reminder_date DATE`
- `date_renewed DATE`
- `parent_renewal_id TEXT`
- `is_future_policy BOOLEAN DEFAULT FALSE`

## UI Location

Buttons appear in the **Actions** column of each renewal row in `app/renewals/page.tsx` (lines ~1083–1106), only when `status === "pending"`.

## Why These Design Choices

- **Prompt-based inputs** for future policy dates: keeps the UI lightweight without building a full modal.
- **Separate `date_renewal_sent` vs `date_renewed`**: QQCatalyst distinguishes when the renewal was sent vs when the policy was actually renewed.
- **Boolean reminder flags** instead of a separate reminders table: simpler to query and update inline with the renewal record.
