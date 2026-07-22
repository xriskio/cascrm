DROP POLICY IF EXISTS "renewals_delete_all" ON renewals;
DROP POLICY IF EXISTS "renewals_delete_admin" ON renewals;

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
