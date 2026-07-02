import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAuth } from "@/lib/auth/api-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const supabase = await createClient()
    const now = new Date()
    const past7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
    const past60Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString()
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
    const today = now.toISOString().split("T")[0]

    const results: Record<string, any[]> = {
      overdueRenewals: [],
      expiringSoon: [],
      staleSubmissions: [],
      staleLeads: [],
      noContactClients: [],
      overdueTasks: [],
      tasksDueToday: [],
    }

    // Overdue renewals
    try {
      const { data } = await supabase
        .from("renewals")
        .select("id, named_insured, policy_number, expiration_date, status, premium")
        .lt("expiration_date", today)
        .neq("status", "archived")
        .order("expiration_date", { ascending: true })
        .limit(20)
      results.overdueRenewals = data || []
    } catch { /* table may not exist */ }

    // Expiring in 30 days
    try {
      const { data } = await supabase
        .from("renewals")
        .select("id, named_insured, policy_number, expiration_date, status, premium")
        .gte("expiration_date", today)
        .lte("expiration_date", in30Days)
        .neq("status", "archived")
        .order("expiration_date", { ascending: true })
        .limit(20)
      results.expiringSoon = data || []
    } catch { /* table may not exist */ }

    // Stale submissions (>7 days, not bound/declined)
    try {
      const { data } = await supabase
        .from("submissions")
        .select("id, tracking_number, client_name, status, policy_type, created_at")
        .lt("created_at", past7Days)
        .not("status", "in", "(bound,declined,completed)")
        .order("created_at", { ascending: true })
        .limit(20)
      results.staleSubmissions = data || []
    } catch { /* table may not exist */ }

    // Stale leads (no activity in 48h)
    try {
      const { data } = await supabase
        .from("leads")
        .select("id, name, status, priority, source, date_entered")
        .lt("date_entered", past7Days)
        .eq("status", "new")
        .order("date_entered", { ascending: true })
        .limit(20)
      results.staleLeads = data || []
    } catch { /* table may not exist */ }

    // Clients not contacted in 60 days
    try {
      const { data } = await supabase
        .from("clients")
        .select("id, name, email, phone, company_name, last_contact_date")
        .or(`last_contact_date.lt.${past60Days},last_contact_date.is.null`)
        .order("last_contact_date", { ascending: true })
        .limit(20)
      results.noContactClients = data || []
    } catch {
      // Fallback: just get clients without last_contact_date filtering
      try {
        const { data } = await supabase
          .from("clients")
          .select("id, name, email, phone, company_name")
          .limit(10)
        results.noContactClients = data || []
      } catch { /* ignore */ }
    }

    // Tasks due today / overdue
    try {
      const { data: dueToday } = await supabase
        .from("tasks")
        .select("id, title, status, due_date, assignee_id")
        .eq("due_date", today)
        .neq("status", "Archived")
        .limit(20)
      results.tasksDueToday = dueToday || []

      const { data: overdue } = await supabase
        .from("tasks")
        .select("id, title, status, due_date, assignee_id")
        .lt("due_date", today)
        .neq("status", "Archived")
        .order("due_date", { ascending: true })
        .limit(20)
      results.overdueTasks = overdue || []
    } catch { /* table may not exist */ }

    return NextResponse.json({
      ...results,
      summary: {
        overdueRenewals: results.overdueRenewals.length,
        expiringSoon: results.expiringSoon.length,
        staleSubmissions: results.staleSubmissions.length,
        staleLeads: results.staleLeads.length,
        noContactClients: results.noContactClients.length,
        overdueTasks: results.overdueTasks.length,
        tasksDueToday: results.tasksDueToday.length,
      },
    })
  } catch (err) {
    console.error("Alerts API error:", err)
    return NextResponse.json({
      overdueRenewals: [],
      expiringSoon: [],
      staleSubmissions: [],
      staleLeads: [],
      noContactClients: [],
      overdueTasks: [],
      tasksDueToday: [],
      summary: {
        overdueRenewals: 0, expiringSoon: 0, staleSubmissions: 0,
        staleLeads: 0, noContactClients: 0, overdueTasks: 0, tasksDueToday: 0,
      },
    })
  }
}
