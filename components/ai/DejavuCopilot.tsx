"use client"

import { useState, useRef, useEffect } from "react"
import { Sparkles, Send, Zap, AlertTriangle, Clock, TrendingUp, Users, MessageSquare, ChevronRight, Loader2 } from "lucide-react"

interface ChatMessage {
  role: "user" | "assistant"
  content: string
  actions?: string[]
}

interface AlertItem {
  type: string
  count: number
  label: string
  color: string
  icon: React.ReactNode
}

const QUICK_ACTIONS = [
  "Which renewals should I prioritize?",
  "Show trucking renewals due in 30 days",
  "What's my production this month?",
  "Who hasn't been contacted in 60 days?",
]

export default function DejavuCopilot() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Good morning! I'm Dejav\u00dc, your AI insurance CRM copilot. Here's your brief for today.",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [alerts, setAlerts] = useState<AlertItem[]>([])
  const [alertsLoading, setAlertsLoading] = useState(true)
  const [recommendations, setRecommendations] = useState<{ label: string; color: string; count: number; href: string }[]>([])
  const [recsLoading, setRecsLoading] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchAlerts()
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages])

  async function fetchAlerts() {
    try {
      const res = await fetch("/api/alerts")
      if (res.ok) {
        const data = await res.json()
        const alertItems: AlertItem[] = []
        const recItems: { label: string; color: string; count: number; href: string }[] = []

        if (data.overdueRenewals?.length) {
          alertItems.push({
            type: "overdue",
            count: data.overdueRenewals.length,
            label: "Overdue renewals",
            color: "#EF4444",
            icon: <AlertTriangle className="w-3.5 h-3.5" />,
          })
          recItems.push({ label: `Contact ${data.overdueRenewals.length} clients with overdue renewals`, color: "#EF4444", count: data.overdueRenewals.length, href: "/renewals" })
        }
        if (data.expiringSoon?.length) {
          alertItems.push({
            type: "expiring",
            count: data.expiringSoon.length,
            label: "Expiring in 30 days",
            color: "#F59E0B",
            icon: <Clock className="w-3.5 h-3.5" />,
          })
          recItems.push({ label: `Send ${data.expiringSoon.length} renewal quotes`, color: "#3B82F6", count: data.expiringSoon.length, href: "/renewals" })
        }
        if (data.staleSubmissions?.length) {
          alertItems.push({
            type: "stale",
            count: data.staleSubmissions.length,
            label: "Stale submissions",
            color: "#8B5CF6",
            icon: <TrendingUp className="w-3.5 h-3.5" />,
          })
          recItems.push({ label: `Review ${data.staleSubmissions.length} stale submissions`, color: "#8B5CF6", count: data.staleSubmissions.length, href: "/submissions" })
        }
        if (data.noContactClients?.length) {
          alertItems.push({
            type: "nocontact",
            count: data.noContactClients.length,
            label: "No contact in 60d",
            color: "#3B82F6",
            icon: <Users className="w-3.5 h-3.5" />,
          })
        }
        if (data.staleLeads?.length) {
          recItems.push({ label: `Follow up ${data.staleLeads.length} stale leads`, color: "#F59E0B", count: data.staleLeads.length, href: "/leads" })
        }
        if (data.overdueTasks?.length) {
          recItems.push({ label: `Complete ${data.overdueTasks.length} overdue tasks`, color: "#EF4444", count: data.overdueTasks.length, href: "/tasks" })
        }
        setAlerts(alertItems)
        setRecommendations(recItems)
      }
    } catch {
      // silently fail
    } finally {
      setAlertsLoading(false)
      setRecsLoading(false)
    }
  }

  async function sendMessage(text: string) {
    if (!text.trim()) return
    const userMsg: ChatMessage = { role: "user", content: text }
    setMessages((m) => [...m, userMsg])
    setInput("")
    setLoading(true)

    try {
      const res = await fetch("/api/ai/dejavu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, context: "dashboard" }),
      })
      if (res.ok) {
        const data = await res.json()
        setMessages((m) => [
          ...m,
          { role: "assistant", content: data.answer || "I'm here to help! What would you like to know?", actions: data.actions },
        ])
      } else {
        setMessages((m) => [
          ...m,
          { role: "assistant", content: "Sorry, I'm having trouble connecting right now. Please try again in a moment." },
        ])
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Connection issue. Please check your network and try again." },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-[340px] min-w-[340px] bg-gradient-to-b from-[#FAFBFF] to-[#F8F6FF] border-l border-purple-100 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-purple-100/60 bg-gradient-to-r from-purple-50/50 to-blue-50/30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <div className="text-[13px] font-bold text-gray-900">Dejav\u00dc</div>
            <div className="text-[10px] text-gray-500">powered by OpenAI</div>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {/* Morning Brief / Alerts */}
        <div className="px-4 py-3">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Morning Brief</div>
          {alertsLoading ? (
            <div className="flex items-center gap-2 text-gray-400 text-xs py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading alerts...
            </div>
          ) : alerts.length === 0 ? (
            <div className="text-[12px] text-gray-400 py-2">All caught up! No urgent alerts.</div>
          ) : (
            <div className="space-y-1.5">
              {alerts.map((a) => (
                <div
                  key={a.type}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-white/60 border border-gray-100 hover:bg-white transition-colors cursor-pointer"
                >
                  <span style={{ color: a.color }}>{a.icon}</span>
                  <div className="flex-1">
                    <div className="text-[12px] font-semibold text-gray-700">{a.label}</div>
                  </div>
                  <span
                    className="text-[12px] font-bold px-2 py-0.5 rounded-md"
                    style={{ color: a.color, background: `${a.color}15` }}
                  >
                    {a.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Actions */}
        <div className="px-4 py-3 border-t border-purple-50">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Recommended Actions</div>
          {recsLoading ? (
            <div className="flex items-center gap-2 text-gray-400 text-xs py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading...
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-[12px] text-gray-400 py-2">No urgent actions needed.</div>
          ) : (
            <div className="space-y-1">
              {recommendations.map((action, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/50 cursor-pointer transition-colors"
                  onClick={() => window.location.href = action.href}
                >
                  <Zap className="w-3 h-3" style={{ color: action.color }} />
                  <span className="text-[11px] text-gray-600">{action.label}</span>
                </div>
              ))}
            </div>
          )}
          <button className="mt-2 text-[11px] font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
            View all recommendations <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-3 border-t border-purple-50">
          <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Ask Dejav\u00dc</div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_ACTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-[11px] px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div className="px-4 py-3 border-t border-purple-50">
          <div className="space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[90%] px-3 py-2 rounded-xl text-[12px] leading-relaxed ${
                    m.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-gray-100 text-gray-700"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 px-3 py-2 rounded-xl flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-500" />
                  <span className="text-[12px] text-gray-500">Dejav\u00dc is thinking...</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Input */}
      <div className="px-3 py-3 border-t border-purple-100/60 bg-white/50">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-gray-200 focus-within:border-blue-300 focus-within:shadow-sm transition-all">
          <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
            placeholder="Ask Dejav\u00dc anything..."
            className="flex-1 bg-transparent text-[12px] text-gray-700 placeholder:text-gray-400 outline-none"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-3 h-3" />
          </button>
        </div>
        <div className="text-[9px] text-gray-400 text-center mt-1.5">
          Dejav\u00dc can make mistakes. Verify important information.
        </div>
      </div>
    </div>
  )
}
