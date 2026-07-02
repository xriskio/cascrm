-- Add QQCatalyst-style renewal workflow columns to renewals table
ALTER TABLE public.renewals
  ADD COLUMN IF NOT EXISTS reminder_60_day_sent BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_30_day_sent BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_15_day_sent BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS next_reminder_date DATE,
  ADD COLUMN IF NOT EXISTS date_renewed DATE,
  ADD COLUMN IF NOT EXISTS parent_renewal_id TEXT,
  ADD COLUMN IF NOT EXISTS is_future_policy BOOLEAN DEFAULT FALSE;

-- Index for fast reminder queries
CREATE INDEX IF NOT EXISTS idx_renewals_reminders 
  ON public.renewals(status, expiration_date) 
  WHERE status = 'pending';

-- Update existing rows to have default values
UPDATE public.renewals 
SET reminder_60_day_sent = FALSE,
    reminder_30_day_sent = FALSE,
    reminder_15_day_sent = FALSE
WHERE reminder_60_day_sent IS NULL;

SELECT 'Renewal workflow columns added successfully' as message;
