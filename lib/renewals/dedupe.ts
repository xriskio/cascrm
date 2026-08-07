export interface RenewalDuplicateCandidate {
  id: string
  policy_number?: string | null
  insured_name?: string | null
  named_insured?: string | null
  client_name?: string | null
}

function normalizeKeyPart(value: string | null | undefined) {
  const normalized = value?.trim()
  return normalized ? normalized.toLowerCase() : null
}

function getRenewalInsuredName(renewal: RenewalDuplicateCandidate) {
  return (
    normalizeKeyPart(renewal.insured_name) ||
    normalizeKeyPart(renewal.named_insured) ||
    normalizeKeyPart(renewal.client_name)
  )
}

export function getDuplicateRenewalIds(renewals: RenewalDuplicateCandidate[] = []) {
  const seen = new Set<string>()
  const duplicateIds: string[] = []

  for (const renewal of renewals) {
    const policyNumber = normalizeKeyPart(renewal.policy_number)
    const insuredName = getRenewalInsuredName(renewal)

    if (!policyNumber || !insuredName) {
      continue
    }

    const key = `${policyNumber}:${insuredName}`

    if (seen.has(key)) {
      duplicateIds.push(renewal.id)
    } else {
      seen.add(key)
    }
  }

  return duplicateIds
}
