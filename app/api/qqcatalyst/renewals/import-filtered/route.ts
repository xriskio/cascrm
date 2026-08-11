export const dynamic = "force-dynamic"
export const runtime = 'nodejs'
export const revalidate = 0

import { type NextRequest, NextResponse } from "next/server"
import { fetchPoliciesLastModified } from "@/lib/qqcatalyst/api-enhanced"
import postgres from "postgres"

export async function POST(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/auth/api-auth")
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const { startDate, endDate } = await request.json()

    if (!startDate || !endDate) {
      return NextResponse.json(
        { success: false, message: "Start date and end date are required" },
        { status: 400 }
      )
    }

    const filterStart = new Date(startDate)
    const filterEnd = new Date(endDate)

    console.log(`🚀 Importing QQCatalyst renewals expiring ${startDate} to ${endDate}...`)

    // Fetch all policies via LastModifiedCreated (wide window) and filter by expiration date
    const allPolicies: any[] = []
    let currentPage = 1
    let totalPages = 1

    do {
      const response = await fetchPoliciesLastModified({
        startDate: "2010-01-01",
        endDate: "2030-12-31",
        pageNumber: currentPage,
        pageSize: 500,
      })

      if (!response.isSuccess && currentPage === 1) {
        return NextResponse.json(
          { success: false, message: "Failed to fetch policies from QQCatalyst" },
          { status: 500 }
        )
      }

      totalPages = response.pagesTotal || 1
      allPolicies.push(...(response.data || []))
      currentPage++

      // Safety cap at 10 pages (5,000 records)
      if (currentPage > 10) break
    } while (currentPage <= totalPages)

    console.log(`📊 Retrieved ${allPolicies.length} total policies from QQCatalyst`)

    // Filter to only policies whose ExpirationDate falls within the requested window
    const filtered = allPolicies.filter((policy: any) => {
      if (!policy.ExpirationDate) return false
      const expDate = new Date(policy.ExpirationDate)
      return expDate >= filterStart && expDate <= filterEnd
    })

    console.log(`📝 Found ${filtered.length} policies expiring between ${startDate} and ${endDate}`)

    if (filtered.length === 0) {
      return NextResponse.json({
        success: true,
        imported: 0,
        total: 0,
        message: "No policies found expiring in the selected date range",
      })
    }

    // Transform to renewals format (matching actual table schema)
    const transformedRenewals = filtered.map((policy: any) => {
      const expirationDate = policy.ExpirationDate || null
      const effectiveDate = policy.EffectiveDate || null
      const policyId = policy.PolicyId || policy.ID
      const policyNumber = policy.PolicyNumber || ""

      const isUpcoming = expirationDate ? new Date(expirationDate) > new Date() : false

      return {
        renewal_id: String(policyId),
        policy_number: policyNumber,
        insured_name: policy.CustomerName || "Unknown",
        policy_type: policy.LOB || policy.PolicyType || "Unknown",
        insurance_carrier: policy.WritingCarrier || policy.Carrier || policy.InsuranceCompany || policy.CarrierName || "Unknown",
        effective_date: effectiveDate,
        expiration_date: expirationDate,
        expiring_premium: policy.TotalPremium ? Number(policy.TotalPremium) : null,
        renewal_premium: policy.TotalPremium ? Number(policy.TotalPremium) : null,
        status: isUpcoming ? "pending" : "expired",
        notes: `Imported from QQCatalyst - Policy ID: ${policyId}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    })

    // Insert via direct SQL to bypass stale PostgREST schema cache
    const dbUrl = process.env.DATABASE_URL
    if (!dbUrl) {
      return NextResponse.json(
        { success: false, message: "DATABASE_URL not configured" },
        { status: 500 }
      )
    }

    console.log(`📝 Attempting to insert ${transformedRenewals.length} renewals...`)
    const sql = postgres(dbUrl)

    try {
      const result = await sql`
        INSERT INTO renewals (
          renewal_id, policy_number, insured_name, policy_type, insurance_carrier,
          effective_date, expiration_date, expiring_premium, renewal_premium,
          status, notes, created_at, updated_at
        )
        VALUES ${sql(transformedRenewals.map(r => [
          r.renewal_id, r.policy_number, r.insured_name, r.policy_type,
          r.insurance_carrier, r.effective_date, r.expiration_date,
          r.expiring_premium, r.renewal_premium, r.status, r.notes,
          r.created_at, r.updated_at
        ]))}
        ON CONFLICT (renewal_id) DO NOTHING
        RETURNING id
      `
      const insertedCount = result.length
      console.log(`✅ Successfully imported ${insertedCount} renewals`)
      await sql.end()
      return NextResponse.json({
        success: true,
        imported: insertedCount,
        total: filtered.length,
        message: `Successfully imported ${insertedCount} renewals from QQCatalyst`,
      })
    } catch (dbError: any) {
      await sql.end()
      console.error("❌ Database error:", dbError)
      return NextResponse.json(
        { success: false, message: `Database error: ${dbError.message}` },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error("❌ Renewals import failed:", error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error during renewals import",
      },
      { status: 500 },
    )
  }
}
