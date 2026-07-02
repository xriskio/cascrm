import { NextRequest, NextResponse } from "next/server"
import { requireAuthApi } from "@/lib/auth/helpers"
import { createClient } from "@supabase/supabase-js"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SYSTEM_PROMPT = `You are Dejav\u00dc, Casurance's AI insurance CRM copilot. You help prioritize renewals, submissions, leads, clients, policies, call logs, and agency production.

Be concise, practical, sales-focused, and compliance-aware. You can recommend actions but should not claim to bind coverage, change policies, or send messages unless a user confirms.

When you provide data, format it clearly. Use bullet points for lists. Keep responses under 200 words unless the user asks for detail.

You have access to these CRM entities:
- renewals (with expiration_date, status, premium, named_insured, policy_number, lob, carrier)
- submissions (with tracking_number, client_name, status, policy_type, quoted_premium, created_at)
- clients (with name, email, phone, company)
- leads (with name, status, priority, source, date_entered)
- tasks (with title, status, due_date, assignee)
- policies (with policy_number, status, premium, expiration_date)

Always be helpful and professional. Sign your responses with "\u2014 Dejav\u00dc".`

export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuthApi(request)
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { message, context } = await request.json()
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "OpenAI API key not configured" }, { status: 500 })
    }

    const model = process.env.OPENAI_MODEL || "gpt-4o-mini"

    // Use regular anon client for data queries (not admin)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Gather CRM context
    let crmContext = ""
    try {
      const now = new Date().toISOString()
      const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      const in7Days = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      const past7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      const past60Days = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()

      const [renewals, submissions, leads, tasks, clients] = await Promise.all([
        supabase.from("renewals")
          .select("named_insured, policy_number, expiration_date, status, premium, lob, carrier")
          .order("expiration_date", { ascending: true })
          .limit(20),
        supabase.from("submissions")
          .select("tracking_number, client_name, status, policy_type, quoted_premium, created_at")
          .order("created_at", { ascending: false })
          .limit(20),
        supabase.from("leads")
          .select("name, status, priority, source, date_entered")
          .order("date_entered", { ascending: false })
          .limit(10),
        supabase.from("tasks")
          .select("title, status, due_date, assignee_id")
          .order("due_date", { ascending: true })
          .limit(10),
        supabase.from("clients")
          .select("name, email, phone, company_name")
          .limit(10),
      ])

      const overdueRenewals = (renewals.data || []).filter(r => r.expiration_date && new Date(r.expiration_date) < new Date())
      const urgentRenewals = (renewals.data || []).filter(r => r.expiration_date && new Date(r.expiration_date) <= new Date(in7Days) && new Date(r.expiration_date) >= new Date())
      const staleSubmissions = (submissions.data || []).filter(s => s.created_at && new Date(s.created_at) < new Date(past7Days) && s.status !== "bound" && s.status !== "declined")

      crmContext = `
Current date: ${now.split("T")[0]}

RENEWALS (${renewals.data?.length || 0} recent):
${(renewals.data || []).slice(0, 10).map(r => `- ${r.named_insured || "Unknown"}: ${r.lob || "Policy"}, expires ${r.expiration_date || "N/A"}, status: ${r.status}, premium: $${r.premium || 0}`).join("\n")}

Overdue: ${overdueRenewals.length}
Urgent (next 7 days): ${urgentRenewals.length}

SUBMISSIONS (${submissions.data?.length || 0} recent):
${(submissions.data || []).slice(0, 10).map(s => `- ${s.client_name || "Unknown"}: ${s.policy_type || "Submission"}, status: ${s.status}, premium: $${s.quoted_premium || 0}`).join("\n")}

Stale (>7 days, not bound): ${staleSubmissions.length}

LEADS (${leads.data?.length || 0}):
${(leads.data || []).slice(0, 5).map(l => `- ${l.name || "Unknown"}: ${l.status}, priority: ${l.priority}, source: ${l.source}`).join("\n")}

TASKS (${tasks.data?.length || 0}):
${(tasks.data || []).slice(0, 5).map(t => `- ${t.title || "Task"}: ${t.status}, due: ${t.due_date || "N/A"}`).join("\n")}

CLIENTS (${clients.data?.length || 0}):
${(clients.data || []).slice(0, 5).map(c => `- ${c.name || "Unknown"}${c.company_name ? ` (${c.company_name})` : ""}`).join("\n")}
`
    } catch {
      crmContext = "CRM data unavailable."
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "system", content: `Here is the current CRM context:\n${crmContext}` },
          { role: "user", content: message },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return NextResponse.json({ error: "OpenAI API error", details: err }, { status: 502 })
    }

    const data = await response.json()
    const answer = data.choices?.[0]?.message?.content || "No response from Dejav\u00dc."

    // Extract actions
    const actions: string[] = []
    const actionMatch = answer.match(/(?:ACTIONS?|Recommended actions?):\s*([\s\S]*?)(?:\n\n|$)/i)
    if (actionMatch) {
      actions.push(...actionMatch[1].split("\n").filter(s => s.trim().startsWith("-") || s.trim().startsWith("\u2022")).map(s => s.replace(/^[\-\u2022]\s*/, "").trim()))
    }

    return NextResponse.json({ answer, actions, alerts: [] })
  } catch (err) {
    console.error("Dejav\u00dc API error:", err)
    return NextResponse.json({ error: "Internal server error", message: String(err) }, { status: 500 })
  }
}
