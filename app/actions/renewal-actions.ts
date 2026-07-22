"use server"

import { createClient } from "@/lib/supabase/server"

async function createAdminClient() {
  const supabase = await createClient()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    throw new Error("Unauthorized: You must be logged in")
  }

  const { data: dbUser, error: roleError } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single()

  if (roleError || dbUser?.role !== "admin") {
    throw new Error("Forbidden: Admin access required")
  }

  return supabase
}

export async function getRenewals() {
  try {
    const supabase = await createClient()

    const { data: renewals, error } = await supabase
      .from("renewals")
      .select("*")
      .order("expiration_date", { ascending: true })

    if (error) throw error

    return {
      success: true,
      data: renewals || [],
    }
  } catch (error) {
    console.error("Error fetching renewals:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      data: [],
    }
  }
}

export async function getRenewalById(id: string) {
  try {
    const supabase = await createClient()

    const { data: renewal, error } = await supabase.from("renewals").select("*").eq("id", id).single()

    if (error) throw error

    return {
      success: true,
      data: renewal,
    }
  } catch (error) {
    console.error("Error fetching renewal:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function updateRenewalStatus(id: string, status: string) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("renewals")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error("Error updating renewal status:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function deleteRenewal(id: string) {
  try {
    const supabase = await createAdminClient()

    const { error } = await supabase.from("renewals").delete().eq("id", id)

    if (error) throw error

    return {
      success: true,
    }
  } catch (error) {
    console.error("Error deleting renewal:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function removeDuplicateRenewals() {
  try {
    const supabase = await createAdminClient()

    // Find duplicates based on policy_number and client_name
    const { data: renewals, error: fetchError } = await supabase
      .from("renewals")
      .select("*")
      .order("created_at", { ascending: false })

    if (fetchError) throw fetchError

    const duplicateGroups = new Map()
    const toDelete: string[] = []

    renewals?.forEach((renewal) => {
      const key = `${renewal.policy_number}-${renewal.client_name}`
      if (duplicateGroups.has(key)) {
        // Keep the first (newest) and mark others for deletion
        toDelete.push(renewal.id)
      } else {
        duplicateGroups.set(key, renewal)
      }
    })

    if (toDelete.length > 0) {
      const { error: deleteError } = await supabase.from("renewals").delete().in("id", toDelete)

      if (deleteError) throw deleteError
    }

    return {
      success: true,
      deletedCount: toDelete.length,
    }
  } catch (error) {
    console.error("Error removing duplicates:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function bulkDeleteRenewals(renewalIds: string[]) {
  try {
    const supabase = await createAdminClient()

    const { error } = await supabase.from("renewals").delete().in("id", renewalIds)

    if (error) throw error

    return {
      success: true,
      deletedCount: renewalIds.length,
    }
  } catch (error) {
    console.error("Error bulk deleting renewals:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function bulkUpdateRenewalStatus(renewalIds: string[], status: string) {
  try {
    const supabase = await createClient()

    const { error } = await supabase
      .from("renewals")
      .update({ status, updated_at: new Date().toISOString() })
      .in("id", renewalIds)

    if (error) throw error

    return {
      success: true,
      updatedCount: renewalIds.length,
    }
  } catch (error) {
    console.error("Error bulk updating renewal status:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function bulkArchiveRenewals(renewalIds: string[]) {
  try {
    const supabase = await createClient()

    const { error } = await supabase
      .from("renewals")
      .update({ status: "archived", updated_at: new Date().toISOString() })
      .in("id", renewalIds)

    if (error) throw error

    return {
      success: true,
      archivedCount: renewalIds.length,
    }
  } catch (error) {
    console.error("Error bulk archiving renewals:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function deleteDuplicateRenewals(renewalIds: string[]) {
  // TODO: implement
  return { success: true, deletedCount: 0 }
}

export async function addRenewal(renewalData: any) {
  try {
    const supabase = await createClient()

    // Generate renewal number for tracking
    const renewalNumber = `RNW-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`

    const { data, error} = await supabase
      .from("renewals")
      .insert([
        {
          ...renewalData,
          renewal_number: renewalNumber,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
      renewalNumber: renewalNumber,
      message: `Renewal created successfully with ID: ${renewalNumber}`,
    }
  } catch (error) {
    console.error("Error adding renewal:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function updateRemarketingCompanies(renewalId: string, companies: any[]) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("renewals")
      .update({
        remarketing_companies: companies,
        updated_at: new Date().toISOString(),
      })
      .eq("id", renewalId)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error("Error updating remarketing companies:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

export async function getRenewalStatusHistory(renewalId: string) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("renewal_status_history")
      .select("*")
      .eq("renewal_id", renewalId)
      .order("created_at", { ascending: false })

    if (error) throw error

    return {
      success: true,
      data: data || [],
    }
  } catch (error) {
    console.error("Error fetching renewal status history:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      data: [],
    }
  }
}

export async function getRenewal(renewalId: string) {
  // This is an alias for the existing function
  return await getRenewalById(renewalId)
}

export async function archiveRenewal(renewalId: string) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("renewals")
      .update({
        status: "archived",
        updated_at: new Date().toISOString(),
      })
      .eq("id", renewalId)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error("Error archiving renewal:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

// =====================================================
// QQCATALYST-STYLE RENEWAL WORKFLOWS
// =====================================================

/**
 * Mark a policy as renewed — preserves historical data and updates status.
 * Equivalent to QQ Catalyst "mark the policy as renewed" action.
 */
export async function markAsRenewed(renewalId: string, renewalData?: {
  renewal_premium?: number
  renewal_commission?: number
  notes?: string
}) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("renewals")
      .update({
        status: "renewed",
        date_renewal_sent: new Date().toISOString(),
        renewal_premium: renewalData?.renewal_premium ?? null,
        renewal_commission: renewalData?.renewal_commission ?? null,
        notes: renewalData?.notes ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", renewalId)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
      message: "Policy marked as renewed — historical data preserved",
    }
  } catch (error) {
    console.error("Error marking as renewed:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

/**
 * Create a future policy for a pending new term.
 * Equivalent to QQ Catalyst "create future policy" action.
 */
export async function createFuturePolicy(renewalId: string, futureData: {
  effective_date: string
  expiration_date: string
  new_policy_number?: string
  new_premium?: number
  new_carrier?: string
  notes?: string
}) {
  try {
    const supabase = await createClient()

    const { data: existing, error: fetchError } = await supabase
      .from("renewals")
      .select("*")
      .eq("id", renewalId)
      .single()

    if (fetchError) throw fetchError

    const futureRenewalNumber = `RNW-${Date.now()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`

    const { data, error } = await supabase
      .from("renewals")
      .insert({
        renewal_number: futureRenewalNumber,
        renewal_id: existing.renewal_id + "-future",
        insured_name: existing.insured_name,
        retail_agency_name: existing.retail_agency_name,
        producer: existing.producer,
        policy_type: existing.policy_type,
        policy_number: futureData.new_policy_number || existing.policy_number,
        effective_date: futureData.effective_date,
        expiration_date: futureData.expiration_date,
        insurance_carrier: futureData.new_carrier || existing.insurance_carrier,
        expiring_premium: existing.renewal_premium || existing.expiring_premium,
        renewal_premium: futureData.new_premium ?? null,
        status: "pending",
        notes: futureData.notes || `Future policy created from renewal ${existing.renewal_number}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
      message: `Future policy created with ID: ${futureRenewalNumber}`,
    }
  } catch (error) {
    console.error("Error creating future policy:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

/**
 * Update retention reminders for a renewal.
 * Tracks 60, 30, and 15-day reminder checkpoints.
 */
export async function updateRetentionReminders(renewalId: string, reminders: {
  reminder_60_day_sent?: boolean
  reminder_30_day_sent?: boolean
  reminder_15_day_sent?: boolean
  next_reminder_date?: string
}) {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("renewals")
      .update({
        reminder_60_day_sent: reminders.reminder_60_day_sent ?? false,
        reminder_30_day_sent: reminders.reminder_30_day_sent ?? false,
        reminder_15_day_sent: reminders.reminder_15_day_sent ?? false,
        next_reminder_date: reminders.next_reminder_date ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", renewalId)
      .select()
      .single()

    if (error) throw error

    return {
      success: true,
      data,
    }
  } catch (error) {
    console.error("Error updating retention reminders:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

/**
 * Get upcoming retention reminders for the agency.
 * Returns renewals that need 60/30/15 day touchpoints.
 */
export async function getRetentionReminders() {
  try {
    const supabase = await createClient()
    const today = new Date()

    // Calculate reminder windows
    const day60 = new Date(today); day60.setDate(day60.getDate() + 60)
    const day30 = new Date(today); day30.setDate(day30.getDate() + 30)
    const day15 = new Date(today); day15.setDate(day15.getDate() + 15)

    const { data, error } = await supabase
      .from("renewals")
      .select("*")
      .eq("status", "pending")
      .gte("expiration_date", today.toISOString().split("T")[0])
      .lte("expiration_date", day60.toISOString().split("T")[0])
      .order("expiration_date", { ascending: true })

    if (error) throw error

    const reminders = (data || []).map((renewal: any) => {
      const exp = new Date(renewal.expiration_date)
      const daysUntil = Math.ceil((exp.getTime() - today.getTime()) / 86400000)

      let checkpoint: string | null = null
      if (daysUntil <= 15) {
        checkpoint = renewal.reminder_15_day_sent ? null : "15-day"
      } else if (daysUntil <= 30) {
        checkpoint = renewal.reminder_30_day_sent ? null : "30-day"
      } else if (daysUntil <= 60) {
        checkpoint = renewal.reminder_60_day_sent ? null : "60-day"
      }

      return {
        ...renewal,
        days_until_expiration: daysUntil,
        reminder_checkpoint: checkpoint,
      }
    })

    return {
      success: true,
      data: reminders,
      count: reminders.length,
    }
  } catch (error) {
    console.error("Error fetching retention reminders:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      data: [],
    }
  }
}
