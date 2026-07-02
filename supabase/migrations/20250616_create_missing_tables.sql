-- PHASE 1: Create missing non-destructive tables
-- Date: 2026-06-16
-- Note: These tables are referenced in code but do not exist in the database.
-- No existing tables are dropped or renamed.

-- 1. users table (profiles with roles)
-- Referenced by: auth-provider, user-actions, admin pages
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE,
  first_name text,
  last_name text,
  name text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'agent', 'user')),
  phone text,
  title text,
  department text,
  avatar_url text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. policies table (insurance policies)
-- Referenced by: client pages, report-actions, policy-info-actions
CREATE TABLE IF NOT EXISTS policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_number text NOT NULL,
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  named_insured text,
  policy_type text,
  insurance_carrier text,
  effective_date date,
  expiration_date date,
  premium numeric,
  commission numeric,
  status text DEFAULT 'active',
  lob text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. notifications table (system alerts)
-- Referenced by: notification-context, notification-center
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  title text NOT NULL,
  message text,
  type text DEFAULT 'info' CHECK (type IN ('info', 'warning', 'error', 'success')),
  read boolean DEFAULT false,
  related_entity_type text,
  related_entity_id text,
  created_at timestamptz DEFAULT now()
);

-- 4. carrier_contacts table
-- Referenced by: carrier-contacts/page, carrier-actions
CREATE TABLE IF NOT EXISTS carrier_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  carrier_name text NOT NULL,
  contact_name text,
  email text,
  phone text,
  address text,
  city text,
  state text,
  zip text,
  website text,
  lob text,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. market_submissions table
-- Referenced by: market-submissions/page, market-submissions/new
CREATE TABLE IF NOT EXISTS market_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_number text,
  client_id uuid,
  market_name text,
  carrier_name text,
  policy_type text,
  status text DEFAULT 'pending',
  quoted_premium numeric,
  submission_date date,
  response_date date,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. inspections table
-- Referenced by: inspection-actions, inspections/page
CREATE TABLE IF NOT EXISTS inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_number text,
  client_id uuid,
  policy_id uuid,
  property_address text,
  inspector_name text,
  inspection_date date,
  status text DEFAULT 'scheduled',
  findings text,
  recommendations text,
  report_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 7. document_requests table (missing documents)
-- Referenced by: document-request-actions, missing-documents/page
CREATE TABLE IF NOT EXISTS document_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number text,
  client_id uuid,
  submission_id uuid,
  document_type text NOT NULL,
  description text,
  status text DEFAULT 'pending',
  priority text DEFAULT 'medium',
  due_date date,
  reminder_sent boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 8. qqcatalyst_sync_logs table
-- Referenced by: multiple import actions
CREATE TABLE IF NOT EXISTS qqcatalyst_sync_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sync_type text NOT NULL,
  status text DEFAULT 'started',
  records_processed integer DEFAULT 0,
  records_inserted integer DEFAULT 0,
  records_updated integer DEFAULT 0,
  records_failed integer DEFAULT 0,
  error_message text,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Add updated_at triggers (if not already present)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to new tables
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'users_updated_at') THEN
    CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'policies_updated_at') THEN
    CREATE TRIGGER policies_updated_at BEFORE UPDATE ON policies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'carrier_contacts_updated_at') THEN
    CREATE TRIGGER carrier_contacts_updated_at BEFORE UPDATE ON carrier_contacts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'market_submissions_updated_at') THEN
    CREATE TRIGGER market_submissions_updated_at BEFORE UPDATE ON market_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'inspections_updated_at') THEN
    CREATE TRIGGER inspections_updated_at BEFORE UPDATE ON inspections FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'document_requests_updated_at') THEN
    CREATE TRIGGER document_requests_updated_at BEFORE UPDATE ON document_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
