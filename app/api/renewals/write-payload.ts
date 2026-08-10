const RENEWAL_WRITE_FIELDS = new Set([
  "renewal_number",
  "renewal_id",
  "qq_policy_id",
  "policy_number",
  "client_name",
  "named_insured",
  "insured_name",
  "retail_agency_name",
  "producer",
  "contact_id",
  "policy_type",
  "lob",
  "effective_date",
  "expiration_date",
  "renewal_date",
  "insurance_carrier",
  "insurance_company",
  "carrier",
  "agent_name",
  "mga",
  "wholesaler_mga",
  "premium",
  "total_premium",
  "expiring_premium",
  "expiring_commission",
  "renewal_premium",
  "renewal_commission",
  "commission_amount",
  "commission_percent",
  "fees",
  "status",
  "archived",
  "last_contact_date",
  "next_follow_up_date",
  "date_renewal_sent",
  "date_quote_received",
  "date_sent_to_insured",
  "remarketing_requested",
  "reason_lost",
  "description",
  "notes",
  "task",
  "documents",
  "client_email",
  "client_phone",
  "preferred_contact_method",
  "current_limits",
  "current_deductibles",
  "number_of_units",
  "renewal_offer_notes",
  "account_manager",
  "assigned_to",
  "json_raw",
])

export function sanitizeRenewalWritePayload(body: unknown) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null
  }

  const sanitized: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(body)) {
    if (RENEWAL_WRITE_FIELDS.has(key)) {
      sanitized[key] = value
    }
  }

  sanitized.updated_at = new Date().toISOString()

  return sanitized
}

