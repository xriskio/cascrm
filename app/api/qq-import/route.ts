export const dynamic = "force-dynamic"

export const runtime = 'nodejs'
export const maxDuration = 300

import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { qqFetch } from "@/lib/qqcatalyst/qq"

const QQ_IMPORT_PAGE_SIZE = 500
const QQ_IMPORT_MAX_PAGES = 50

function compact<T extends Record<string, unknown>>(record: T): T {
  return Object.fromEntries(Object.entries(record).filter(([, value]) => value !== undefined)) as T
}

function normalizeId(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null
  return String(value)
}

function parseQQItems(response: any, keys: string[]): any[] {
  if (Array.isArray(response)) return response

  for (const key of [...keys, "Data", "data", "items", "Items", "value"]) {
    const value = response?.[key]
    if (Array.isArray(value)) return value
  }

  return []
}

function getPagesTotal(response: any): number | null {
  const pagesTotal = response?.PagesTotal ?? response?.TotalPages ?? response?.pagesTotal ?? response?.totalPages
  const parsed = Number(pagesTotal)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

async function fetchAllQQPages(pathForPage: (page: number) => string, keys: string[]) {
  const allItems: any[] = []

  for (let page = 1; page <= QQ_IMPORT_MAX_PAGES; page++) {
    const response = await qqFetch(pathForPage(page))
    const items = parseQQItems(response, keys)

    if (items.length === 0) break

    allItems.push(...items)

    const pagesTotal = getPagesTotal(response)
    if (pagesTotal ? page >= pagesTotal : items.length < QQ_IMPORT_PAGE_SIZE) break
  }

  return allItems
}

function toISOStringOrNull(value: unknown): string | null {
  if (!value) return null

  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function toNumberOrNull(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null

  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export async function GET(request: NextRequest) {
  const { requireAuth } = await import("@/lib/auth/api-auth")
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    console.log("Starting full QQ import...")

    const supabase = await createClient()
    let contactsImported = 0
    let renewalsImported = 0
    const today = new Date().toISOString().slice(0, 10)

    // Step 1: Import Contacts
    console.log("Importing contacts...")
    const contactsData = await fetchAllQQPages(
      (page) =>
        `/Contacts/LastModifiedCreated?startDate=2000-01-01&endDate=${today}&pageNumber=${page}&pageSize=${QQ_IMPORT_PAGE_SIZE}`,
      ["Contacts"],
    )
    console.log(`Found ${contactsData.length} contacts`)

    // Process contacts
    for (const contact of contactsData) {
      const contactId = normalizeId(contact.EntityID ?? contact.ContactID ?? contact.ContactId ?? contact.CustomerID)
      if (!contactId) {
        console.warn("Skipping QQ contact with no stable identifier")
        continue
      }

      try {
        const { error } = await supabase
          .from("clients")
          .upsert(
            compact({
              qq_contact_id: contactId,
              customer_id: normalizeId(contact.CustomerID),
              entity_id: normalizeId(contact.EntityID),
              contact_name: contact.ContactName || contact.DisplayName || null,
              first_name: contact.FirstName || null,
              last_name: contact.LastName || null,
              name:
                contact.DisplayName ||
                contact.ContactName ||
                `${contact.FirstName || ""} ${contact.LastName || ""}`.trim() ||
                "Unknown Name",
              business_name: contact.BusinessName || contact.CompanyName || null,
              email: contact.Email || contact.EmailAddress1 || null,
              phone: contact.Phone || contact.Phone1 || null,
              address: contact.Line1 || contact.Address1 || contact.Address || null,
              city: contact.City || null,
              state: contact.State || null,
              zip: contact.Zip || contact.ZipCode || null,
              zip_code: contact.ZipCode || contact.Zip || null,
              status: "active",
              json_raw: contact,
              updated_at: new Date().toISOString(),
            }),
            { onConflict: "qq_contact_id" },
          )
          .select()

        if (error) {
          console.error(`Error importing contact ${contactId}:`, error)
        } else {
          contactsImported++
        }
      } catch (err) {
        console.error(`Error processing contact ${contactId}:`, err)
      }
    }

    // Step 2: Import Policies/Renewals
    console.log("Importing policies/renewals...")
    const policiesData = await fetchAllQQPages(
      (page) =>
        `/Policies/LastModifiedCreated?startDate=2000-01-01&endDate=${today}&pageNumber=${page}&pageSize=${QQ_IMPORT_PAGE_SIZE}`,
      ["Policies"],
    )
    console.log(`Found ${policiesData.length} policies`)

    // Process policies as renewals
    for (const policy of policiesData) {
      const policyId = normalizeId(policy.PolicyID ?? policy.PolicyId ?? policy.Id ?? policy.id)
      if (!policyId) {
        console.warn("Skipping QQ policy with no stable identifier")
        continue
      }

      try {
        // Find the client by QQ contact ID
        const policyContactId = normalizeId(policy.ContactID ?? policy.ContactId ?? policy.CustomerID ?? policy.CustomerId)
        const { data: clientData } = await supabase
          .from("clients")
          .select("id, name")
          .eq("qq_contact_id", policyContactId || "")
          .maybeSingle()

        const clientId = clientData?.id
        const clientName =
          clientData?.name || policy.CustomerName || policy.NamedInsured || policy.InsuredName || "Unknown Client"
        const expirationDate = toISOStringOrNull(policy.ExpirationDate ?? policy.Expiration)
        const effectiveDate = toISOStringOrNull(policy.EffectiveDate ?? policy.Effective)
        const premium = toNumberOrNull(policy.TotalPremium ?? policy.Premium)

        // Insert or update the renewal
        const { error } = await supabase
          .from("renewals")
          .upsert(
            compact({
              client_id: clientId,
              client_name: clientName,
              named_insured: clientName,
              policy_number: policy.PolicyNumber || policy.PolicyNo || null,
              policy_type: policy.LineOfBusiness || policy.LOB || policy.PolicyType || "Unknown",
              lob: policy.LineOfBusiness || policy.LOB || policy.PolicyType || null,
              carrier: policy.CarrierName || policy.WritingCarrier || policy.Carrier || null,
              insurance_company: policy.WritingCarrier || policy.CarrierName || policy.Carrier || null,
              effective_date: effectiveDate,
              expiration_date: expirationDate,
              policy_premium: premium,
              premium,
              total_premium: premium,
              status: "pending",
              qq_policy_id: policyId,
              json_raw: policy,
              updated_at: new Date().toISOString(),
            }),
            { onConflict: "qq_policy_id" },
          )
          .select()

        if (error) {
          console.error(`Error importing policy ${policyId}:`, error)
        } else {
          renewalsImported++
        }
      } catch (err) {
        console.error(`Error processing policy ${policyId}:`, err)
      }
    }

    return NextResponse.json({
      success: true,
      message: "Import completed successfully",
      contacts: contactsImported,
      renewals: renewalsImported,
      data: {
        contactsImported,
        clientsImported: contactsImported,
        policiesFetched: policiesData.length,
        renewalsImported,
      },
    })
  } catch (error) {
    console.error("Import failed:", error)
    return NextResponse.json(
      {
        success: false,
        message: `Import failed: ${error instanceof Error ? error.message : String(error)}`,
        error: `Import failed: ${error instanceof Error ? error.message : String(error)}`,
      },
      { status: 500 },
    )
  }
}
