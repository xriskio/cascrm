const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function test() {
  const start = Date.now();

  // Query 1: renewals
  const r1 = await supabase
    .from('renewals')
    .select('id, named_insured, client_name, policy_number, lob, carrier, status, premium, expiration_date, created_at, updated_at, agent_name')
    .neq('status', 'archived');
  console.log('Renewals query took', Date.now() - start, 'ms');
  console.log('Renewals count:', r1.data?.length || 0, 'Error:', r1.error?.message || 'none');

  // Query 2: submissions
  const s1 = await supabase
    .from('submissions')
    .select('id, tracking_number, client_name, policy_type, carrier, status, quoted_premium, expiration_date, created_at, updated_at, assigned_agent')
    .neq('status', 'declined');
  console.log('Submissions query took', Date.now() - start, 'ms');
  console.log('Submissions count:', s1.data?.length || 0, 'Error:', s1.error?.message || 'none');

  // Process
  const items = [];
  for (const r of (r1.data || [])) {
    const daysUntil = r.expiration_date
      ? Math.ceil((new Date(r.expiration_date).getTime() - Date.now()) / 86400000)
      : undefined;
    items.push({
      id: r.id,
      type: 'renewal',
      clientName: r.named_insured || r.client_name || '—',
      status: r.status || 'pending',
      premium: parseFloat(r.premium) || 0,
      expiryDate: r.expiration_date,
      daysUntilExpiry: daysUntil,
    });
  }
  console.log('Transformed items:', items.length);
  console.log('Total time:', Date.now() - start, 'ms');
}

test().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
