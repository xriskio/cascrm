"use server"

import { createClient } from "@/lib/supabase"
import { handleAsyncError } from "@/lib/error-utils"
import { requireRoleServerAction } from "@/lib/auth/helpers"

export async function generateRenewalQuote(renewalId: string, quoteData: any) {
  try {
    await requireRoleServerAction("agent")

    // Generate unique quote number
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    const quoteNumber = `RQ-${timestamp}-${random}`
    const adminSupabase = createClient({ useServiceRole: true })

    // Update renewal with quote data
    const { data, error } = await adminSupabase
      .from("renewals")
      .update({
        quote_number: quoteNumber,
        quote_data: quoteData,
        quote_generated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", renewalId)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      quoteNumber,
      data,
    }
  } catch (error) {
    return handleAsyncError(error)
  }
}
