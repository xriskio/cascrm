const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const QQ_API_URL = process.env.QQCATALYST_API_URL;
const QQ_TOKEN = process.env.QQCATALYST_BEARER_TOKEN;

console.log('ENV check:', {
  SUPABASE_URL: SUPABASE_URL ? 'set' : 'MISSING',
  SUPABASE_KEY: SUPABASE_KEY ? 'set' : 'MISSING',
  QQ_API_URL: QQ_API_URL ? 'set' : 'MISSING',
  QQ_TOKEN: QQ_TOKEN ? 'set' : 'MISSING',
});

if (!SUPABASE_URL || !SUPABASE_KEY || !QQ_API_URL || !QQ_TOKEN) {
  console.error('Missing required env vars');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

async function fetchPolicies(page = 1, pageSize = 500) {
  const qs = new URLSearchParams({
    startDate: '2010-01-01',
    endDate: '2030-12-31',
    pageNumber: String(page),
    pageSize: String(pageSize),
  });
  const url = `${QQ_API_URL}/Policies/LastModifiedCreated?${qs.toString()}`;
  console.log(`Fetching page ${page}...`);
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${QQ_TOKEN}`,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`QQCatalyst API error ${res.status}: ${text}`);
  }
  return await res.json();
}

async function importRenewals() {
  const filterStart = new Date('2026-02-26');
  const filterEnd = new Date('2026-06-26');

  const allPolicies = [];
  let page = 1;
  let totalPages = 1;

  do {
    const response = await fetchPolicies(page, 500);
    totalPages = response.PagesTotal || 1;
    const data = response.Data || [];
    console.log(`Page ${page}: ${data.length} policies (total pages ${totalPages})`);
    allPolicies.push(...data);
    page++;
    if (page > 10) break;
  } while (page <= totalPages);

  console.log(`Total policies fetched: ${allPolicies.length}`);

  const filtered = allPolicies.filter((policy) => {
    if (!policy.ExpirationDate) return false;
    const exp = new Date(policy.ExpirationDate);
    return exp >= filterStart && exp <= filterEnd;
  });

  console.log(`Policies expiring 2026-02-26 to 2026-06-26: ${filtered.length}`);

  if (filtered.length === 0) {
    console.log('No policies to import.');
    return;
  }

  const now = new Date();
  const transformed = filtered.map((policy) => {
    const policyId = policy.PolicyId || policy.ID;
    const expDate = policy.ExpirationDate ? new Date(policy.ExpirationDate) : null;
    const isUpcoming = expDate ? expDate > now : false;
    return {
      policy_id: String(policyId),
      policy_number: policy.PolicyNumber || '',
      client_name: policy.CustomerName || 'Unknown',
      insured_name: policy.CustomerName || null,
      business_name: policy.CustomerName || null,
      policy_type: policy.LOB || policy.PolicyType || 'Unknown',
      carrier: policy.WritingCarrier || null,
      effective_date: policy.EffectiveDate || null,
      expiration_date: policy.ExpirationDate || null,
      premium: policy.TotalPremium || null,
      policy_premium: policy.TotalPremium || null,
      agent_name: policy.AgentName || null,
      source: 'qqcatalyst',
      external_id: String(policyId),
      status: isUpcoming ? 'pending' : 'expired',
      notes: `Imported from QQCatalyst - Policy ID: ${policyId}`,
      json_raw: policy,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };
  });

  console.log(`Inserting ${transformed.length} renewals...`);

  const { data, error } = await supabase
    .from('renewals')
    .insert(transformed)
    .select();

  if (error) {
    console.error('Insert error:', error.message);
    if (error.code === '23505') {
      console.log('Duplicate key violation — some renewals already exist.');
    }
    return;
  }

  console.log(`Successfully inserted ${data?.length || 0} renewals.`);
}

async function countRenewals() {
  const { data, error } = await supabase
    .from('renewals')
    .select('*', { count: 'exact', head: true })
    .gte('expiration_date', '2026-02-26')
    .lte('expiration_date', '2026-06-26');

  if (error) console.error('Count error:', error.message);
  else console.log(`Current renewals in target range: ${data?.length ?? 'unknown'}`);

  const { count: totalCount } = await supabase
    .from('renewals')
    .select('*', { count: 'exact', head: true });
  console.log(`Total renewals in DB: ${totalCount ?? 'unknown'}`);
}

(async () => {
  await countRenewals();
  await importRenewals();
  await countRenewals();
})().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
