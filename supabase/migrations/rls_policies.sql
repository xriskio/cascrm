-- RLS Policies for InsureTrac
-- Run this migration to enable RLS on tables and create policies

-- Enable RLS on tables that don't have it yet
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE incoming_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE renewals ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- ============================================
-- users table
-- ============================================
CREATE POLICY "users_select_own" ON users
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "users_select_admin" ON users
  FOR SELECT
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

CREATE POLICY "users_update_admin" ON users
  FOR UPDATE
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

CREATE POLICY "users_insert_admin" ON users
  FOR INSERT
  WITH CHECK ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

CREATE POLICY "users_delete_admin" ON users
  FOR DELETE
  USING ((SELECT role FROM users WHERE id = auth.uid()) = 'admin');

-- ============================================
-- clients table
-- ============================================
CREATE POLICY "clients_select_all" ON clients
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "clients_insert_all" ON clients
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "clients_update_all" ON clients
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "clients_delete_all" ON clients
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- incoming_calls table
-- ============================================
CREATE POLICY "incoming_calls_select_all" ON incoming_calls
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "incoming_calls_insert_all" ON incoming_calls
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "incoming_calls_update_all" ON incoming_calls
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "incoming_calls_delete_all" ON incoming_calls
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- leads table
-- ============================================
CREATE POLICY "leads_select_all" ON leads
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "leads_insert_all" ON leads
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "leads_update_all" ON leads
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "leads_delete_all" ON leads
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- renewals table
-- ============================================
CREATE POLICY "renewals_select_all" ON renewals
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "renewals_insert_all" ON renewals
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "renewals_update_all" ON renewals
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "renewals_delete_admin" ON renewals
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.users
      WHERE users.id = auth.uid()
        AND users.role = 'admin'
    )
  );

-- ============================================
-- submissions table
-- ============================================
CREATE POLICY "submissions_select_all" ON submissions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "submissions_insert_all" ON submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "submissions_update_all" ON submissions
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "submissions_delete_all" ON submissions
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- tasks table
-- ============================================
CREATE POLICY "tasks_select_all" ON tasks
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "tasks_insert_all" ON tasks
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "tasks_update_all" ON tasks
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "tasks_delete_all" ON tasks
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- policies table
-- ============================================
CREATE POLICY "policies_select_all" ON policies
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "policies_insert_all" ON policies
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "policies_update_all" ON policies
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "policies_delete_all" ON policies
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- notifications table
-- ============================================
CREATE POLICY "notifications_select_own" ON notifications
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "notifications_insert_all" ON notifications
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "notifications_update_own" ON notifications
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "notifications_delete_own" ON notifications
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- carrier_contacts table
-- ============================================
CREATE POLICY "carrier_contacts_select_all" ON carrier_contacts
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "carrier_contacts_insert_all" ON carrier_contacts
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "carrier_contacts_update_all" ON carrier_contacts
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "carrier_contacts_delete_all" ON carrier_contacts
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- market_submissions table
-- ============================================
CREATE POLICY "market_submissions_select_all" ON market_submissions
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "market_submissions_insert_all" ON market_submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "market_submissions_update_all" ON market_submissions
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "market_submissions_delete_all" ON market_submissions
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- inspections table
-- ============================================
CREATE POLICY "inspections_select_all" ON inspections
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "inspections_insert_all" ON inspections
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "inspections_update_all" ON inspections
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "inspections_delete_all" ON inspections
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- document_requests table
-- ============================================
CREATE POLICY "document_requests_select_all" ON document_requests
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "document_requests_insert_all" ON document_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "document_requests_update_all" ON document_requests
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "document_requests_delete_all" ON document_requests
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================
-- qqcatalyst_sync_logs table
-- ============================================
CREATE POLICY "sync_logs_select_all" ON qqcatalyst_sync_logs
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "sync_logs_insert_all" ON qqcatalyst_sync_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "sync_logs_update_all" ON qqcatalyst_sync_logs
  FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "sync_logs_delete_all" ON qqcatalyst_sync_logs
  FOR DELETE
  TO authenticated
  USING (true);
