-- PHASE 1: RLS Policy Plan
-- Date: 2026-06-16
-- Applied only to new tables. Existing tables NOT modified to avoid breaking app.
-- All policies use the authenticated role.

-- Enable RLS on new tables only
ALTER TABLE IF EXISTS users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS carrier_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS market_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS document_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS qqcatalyst_sync_logs ENABLE ROW LEVEL SECURITY;

-- Policies for users table
-- Users can read their own profile. Admins can read all.
CREATE POLICY users_select_own ON users
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  ));

-- Users can update their own profile. Admins can update any.
CREATE POLICY users_update_own ON users
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  ));

-- Only admins can insert/delete users
CREATE POLICY users_insert_admin ON users
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY users_delete_admin ON users
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  ));

-- Policies for policies table
CREATE POLICY policies_select_all ON policies
  FOR SELECT TO authenticated USING (true);

CREATE POLICY policies_insert_all ON policies
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY policies_update_all ON policies
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY policies_delete_all ON policies
  FOR DELETE TO authenticated USING (true);

-- Policies for notifications table
CREATE POLICY notifications_select_own ON notifications
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY notifications_insert_all ON notifications
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY notifications_update_own ON notifications
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- Policies for carrier_contacts table
CREATE POLICY carrier_contacts_select_all ON carrier_contacts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY carrier_contacts_insert_all ON carrier_contacts
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY carrier_contacts_update_all ON carrier_contacts
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY carrier_contacts_delete_all ON carrier_contacts
  FOR DELETE TO authenticated USING (true);

-- Policies for market_submissions table
CREATE POLICY market_submissions_select_all ON market_submissions
  FOR SELECT TO authenticated USING (true);

CREATE POLICY market_submissions_insert_all ON market_submissions
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY market_submissions_update_all ON market_submissions
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY market_submissions_delete_all ON market_submissions
  FOR DELETE TO authenticated USING (true);

-- Policies for inspections table
CREATE POLICY inspections_select_all ON inspections
  FOR SELECT TO authenticated USING (true);

CREATE POLICY inspections_insert_all ON inspections
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY inspections_update_all ON inspections
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY inspections_delete_all ON inspections
  FOR DELETE TO authenticated USING (true);

-- Policies for document_requests table
CREATE POLICY document_requests_select_all ON document_requests
  FOR SELECT TO authenticated USING (true);

CREATE POLICY document_requests_insert_all ON document_requests
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY document_requests_update_all ON document_requests
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY document_requests_delete_all ON document_requests
  FOR DELETE TO authenticated USING (true);

-- Policies for qqcatalyst_sync_logs table
CREATE POLICY sync_logs_select_all ON qqcatalyst_sync_logs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY sync_logs_insert_all ON qqcatalyst_sync_logs
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY sync_logs_update_all ON qqcatalyst_sync_logs
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY sync_logs_delete_all ON qqcatalyst_sync_logs
  FOR DELETE TO authenticated USING (true);
