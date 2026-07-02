const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

function daysUntil(date) {
  if (!date) return undefined;
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

async function test() {
  const start = Date.now();

  try {
    const { data: renewals, error: re } = await supabase
      .from('renewals')
      .select('id, named_insured, client_name, policy_number, lob, carrier, status, premium, expiration_date, created_at, updated_at, agent_name')
      .neq('status', 'archived');

    if (re) {
      console.error('Renewals error:', re.message);
      return;
    }
    console.log('Renewals:', renewals.length);

    const { data: submissionsRaw, error: se } = await supabase
      .from('submissions')
      .select('id, tracking_number, client_name, policy_type, carrier, status, quoted_premium, created_at, updated_at, assigned_agent')
      .neq('status', 'declined');

    if (se) {
      console.error('Submissions error:', se.message);
      return;
    }
    console.log('Submissions:', submissionsRaw.length);

    const submissions = (submissionsRaw || []).map(s => ({
      ...s,
      expiration_date: s.expiration_date ?? null,
    }));

    const renewalItems = (renewals || []).map(r => ({
      id: r.id,
      type: 'renewal',
      clientName: r.named_insured || r.client_name || '—',
      policyNumber: r.policy_number,
      status: r.status || 'pending',
      policyType: r.lob || '—',
      carrier: r.carrier || '—',
      premium: parseFloat(r.premium) || 0,
      expiryDate: r.expiration_date,
      daysUntilExpiry: daysUntil(r.expiration_date),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      assignedAgent: r.agent_name,
    }));

    const submissionItems = (submissions || []).map(s => ({
      id: s.id,
      type: 'submission',
      clientName: s.client_name || '—',
      trackingNumber: s.tracking_number,
      status: s.status || 'pending',
      policyType: s.policy_type || '—',
      carrier: s.carrier || '—',
      premium: parseFloat(s.quoted_premium) || 0,
      quotedPremium: parseFloat(s.quoted_premium),
      expiryDate: s.expiration_date,
      daysUntilExpiry: daysUntil(s.expiration_date),
      createdAt: s.created_at,
      updatedAt: s.updated_at,
      assignedAgent: s.assigned_agent,
    }));

    const items = [...renewalItems, ...submissionItems];
    items.sort((a, b) => {
      const aD = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
      const bD = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
      return aD - bD;
    });

    const limited = items.slice(0, 5);

    const byStatus = {};
    items.forEach(i => { byStatus[i.status] = (byStatus[i.status] || 0) + 1; });

    const metrics = {
      total: items.length,
      byStatus,
      byType: { renewal: renewalItems.length, submission: submissionItems.length },
      overdue: items.filter(i => i.daysUntilExpiry !== undefined && i.daysUntilExpiry < 0).length,
      urgent: items.filter(i => i.daysUntilExpiry !== undefined && i.daysUntilExpiry >= 0 && i.daysUntilExpiry <= 7).length,
    };

    console.log('Total items:', items.length);
    console.log('Metrics:', JSON.stringify(metrics, null, 2));
    console.log('First item:', JSON.stringify(limited[0], null, 2));
    console.log('Total time:', Date.now() - start, 'ms');

  } catch (err) {
    console.error('Test error:', err);
  }
}

test();
