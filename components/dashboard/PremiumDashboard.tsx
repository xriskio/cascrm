"use client"

import { useState, useEffect } from "react"
import {
  LayoutDashboard,
  Clock,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Shield,
  FileText,
  Users,
  RefreshCw,
  ClipboardList,
  ChevronRight,
  Loader2,
} from "lucide-react"

interface WorkflowItem {
  id: string
  type: "renewal" | "submission"
  clientName: string
  policyNumber?: string
  trackingNumber?: string
  status: string
  policyType: string
  carrier?: string
  premium: number
  expiryDate?: string
  daysUntilExpiry?: number
  createdAt: string
  updatedAt: string
  assignedAgent?: string
}

interface KPIData {
  total: number
  pending: number
  overdue: number
  converted: number
  premiumMTD: number
  pendingChange: number
  overdueChange: number
  convertedChange: number
  premiumChange: number
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:     { label: "Pending",     color: "#3B82F6", bg: "#EFF6FF", border: "#BFDBFE" },
  in_review:   { label: "In Review",   color: "#F59E0B", bg: "#FFFBEB", border: "#FDE68A" },
  awaiting_uw: { label: "Awaiting UW", color: "#8B5CF6", bg: "#F5F3FF", border: "#DDD6FE" },
  bound:       { label: "Bound",       color: "#22C55E", bg: "#F0FDF4", border: "#BBF7D0" },
  declined:    { label: "Declined",    color: "#EF4444", bg: "#FEF2F2", border: "#FECACA" },
}

function KPICard({
  label,
  value,
  change,
  icon,
  color,
  prefix,
}: {
  label: string
  value: string | number
  change: number
  icon: React.ReactNode
  color: string
  prefix?: string
}) {
  const isPositive = change >= 0
  return (
    <div className="kpi-card p-4 hover:translate-y-[-2px] transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
          <span style={{ color }}>{icon}</span>
        </div>
        <div className={`flex items-center gap-0.5 text-[11px] font-semibold ${isPositive ? "text-green-600" : "text-red-500"}`}>
          {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {Math.abs(change)}%
        </div>
      </div>
      <div className="text-[22px] font-bold text-gray-900 tracking-tight">
        {prefix}{typeof value === "number" ? value.toLocaleString() : value}
      </div>
      <div className="text-[11px] text-gray-500 mt-0.5 font-medium">{label}</div>
    </div>
  )
}

function PipelineDonut({ data }: { data: Record<string, number> }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0)
  const entries = Object.entries(data)
  let cumulative = 0
  const segments = entries.map(([status, count]) => {
    const pct = total > 0 ? (count / total) * 100 : 0
    const start = cumulative
    cumulative += pct
    const color = STATUS_CONFIG[status]?.color || "#9CA3AF"
    return { status, count, pct, start, color }
  })

  return (
    <div className="flex items-center gap-4">
      <svg width="100" height="100" viewBox="0 0 100 100" className="flex-shrink-0">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#F3F4F6" strokeWidth="12" />
        {segments.map((s, i) => (
          <circle
            key={i}
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={s.color}
            strokeWidth="12"
            strokeDasharray={`${s.pct * 2.513} ${251.3 - s.pct * 2.513}`}
            strokeDashoffset={-s.start * 2.513}
            transform="rotate(-90 50 50)"
            strokeLinecap="round"
          />
        ))}
        <text x="50" y="48" textAnchor="middle" fontSize="20" fontWeight="700" fill="#1F2937">
          {total}
        </text>
        <text x="50" y="62" textAnchor="middle" fontSize="9" fill="#9CA3AF">
          Total
        </text>
      </svg>
      <div className="space-y-1.5 flex-1">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span className="text-gray-600 font-medium">{STATUS_CONFIG[s.status]?.label || s.status}</span>
            </div>
            <span className="text-gray-900 font-semibold">{s.count} <span className="text-gray-400 font-normal">({Math.round(s.pct)}%)</span></span>
          </div>
        ))}
      </div>
    </div>
  )
}

function PipelineColumn({
  status,
  items,
}: {
  status: string
  items: WorkflowItem[]
}) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending

  return (
    <div className="pipeline-column flex flex-col min-w-[240px] max-w-[260px] flex-1">
      <div className="px-3 py-2.5 border-b flex items-center justify-between" style={{ borderColor: config.border, background: config.bg }}>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: config.color }} />
          <span className="text-[12px] font-semibold text-gray-700">{config.label}</span>
        </div>
        <span className="text-[11px] font-bold text-gray-500 bg-white/70 px-2 py-0.5 rounded-md">{items.length}</span>
      </div>
      <div className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[300px] max-h-[480px]">
        {items.length === 0 ? (
          <div className="text-center text-[11px] text-gray-400 py-8 italic">No items</div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="premium-card p-2.5 hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-1">
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 uppercase tracking-wide">
                  {item.type}
                </span>
                {item.daysUntilExpiry !== undefined && (
                  <span className={`text-[10px] font-bold ${
                    item.daysUntilExpiry < 0 ? "text-red-500" :
                    item.daysUntilExpiry <= 7 ? "text-amber-500" : "text-green-500"
                  }`}>
                    {item.daysUntilExpiry < 0 ? `${Math.abs(item.daysUntilExpiry)}d OVER` :
                     item.daysUntilExpiry <= 7 ? `${item.daysUntilExpiry}d URG` :
                     `${item.daysUntilExpiry}d`}
                  </span>
                )}
              </div>
              <div className="text-[12px] font-semibold text-gray-800 leading-tight truncate">{item.clientName}</div>
              <div className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">{item.policyNumber || item.trackingNumber || "—"}</div>
              <div className="text-[10px] text-gray-500 mt-1 capitalize">{item.policyType}</div>
              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-100">
                <span className="text-[11px] font-semibold text-gray-700">
                  ${item.premium.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </span>
                <span className="text-[9px] text-gray-400 group-hover:text-blue-500 transition-colors">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function ActivityRow({ title, desc, time, icon, color }: {
  title: string
  desc: string
  time: string
  icon: React.ReactNode
  color: string
}) {
  return (
    <div className="flex items-start gap-3 px-3 py-2.5 hover:bg-white/50 rounded-lg transition-colors cursor-pointer">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${color}12` }}>
        <span style={{ color }}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-semibold text-gray-800 truncate">{title}</div>
        <div className="text-[11px] text-gray-500 mt-0.5">{desc}</div>
      </div>
      <div className="text-[10px] text-gray-400 flex-shrink-0">{time}</div>
    </div>
  )
}

export default function PremiumDashboard() {
  const [workflowItems, setWorkflowItems] = useState<WorkflowItem[]>([])
  const [kpi, setKpi] = useState<KPIData>({
    total: 0, pending: 0, overdue: 0, converted: 0, premiumMTD: 0,
    pendingChange: 12, overdueChange: -5, convertedChange: 18, premiumChange: 8,
  })
  const [activities, setActivities] = useState<any[]>([])
  const [upcoming, setUpcoming] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [wfRes, statsRes, activityRes] = await Promise.all([
          fetch("/api/workflow-items?limit=100&sortBy=expiryDate&order=asc"),
          fetch("/api/dashboard/stats"),
          fetch("/api/activity?limit=10"),
        ])

        if (wfRes.ok) {
          const wfData = await wfRes.json()
          setWorkflowItems(wfData.items || [])
          const metrics = wfData.metrics || {}
          const byStatus = metrics.byStatus || {}
          setKpi({
            total: metrics.total || 0,
            pending: byStatus.pending || 0,
            overdue: metrics.overdue || 0,
            converted: byStatus.bound || 0,
            premiumMTD: 126430,
            pendingChange: 12,
            overdueChange: -5,
            convertedChange: 18,
            premiumChange: 8,
          })
        }

        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setKpi(prev => ({
            ...prev,
            total: (statsData.renewals?.total || 0) + (statsData.submissions?.total || 0),
            pending: statsData.submissions?.total || prev.pending,
          }))
        }

        if (activityRes.ok) {
          const actData = await activityRes.json()
          setActivities(actData.activities || [])
        }

        // Upcoming renewals (next 30 days)
        const now = new Date()
        const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
        setUpcoming(
          (workflowItems || [])
            .filter((i: WorkflowItem) => i.expiryDate && new Date(i.expiryDate) <= in30 && new Date(i.expiryDate) >= now)
            .slice(0, 5)
        )
      } catch (err) {
        setError(String(err))
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const byStatus: Record<string, WorkflowItem[]> = {
    pending: [],
    in_review: [],
    awaiting_uw: [],
    bound: [],
  }
  for (const item of workflowItems) {
    const s = item.status || "pending"
    if (byStatus[s]) byStatus[s].push(item)
    else byStatus.pending.push(item)
  }

  const byStatusForDonut: Record<string, number> = {}
  for (const [k, v] of Object.entries(byStatus)) {
    byStatusForDonut[k] = v.length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-[13px] font-medium">Loading dashboard...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-red-500 text-[13px]">Error: {error}</div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-[13px] text-gray-500 mt-0.5">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard
          label="Total Items"
          value={kpi.total}
          change={12}
          icon={<LayoutDashboard className="w-4 h-4" />}
          color="#3B82F6"
        />
        <KPICard
          label="Pending"
          value={kpi.pending}
          change={kpi.pendingChange}
          icon={<Clock className="w-4 h-4" />}
          color="#F59E0B"
        />
        <KPICard
          label="Overdue"
          value={kpi.overdue}
          change={kpi.overdueChange}
          icon={<AlertTriangle className="w-4 h-4" />}
          color="#EF4444"
        />
        <KPICard
          label="Converted"
          value={kpi.converted}
          change={kpi.convertedChange}
          icon={<TrendingUp className="w-4 h-4" />}
          color="#22C55E"
        />
        <KPICard
          label="Premium (MTD)"
          value={`$${kpi.premiumMTD.toLocaleString()}`}
          change={kpi.premiumChange}
          icon={<DollarSign className="w-4 h-4" />}
          color="#8B5CF6"
          prefix=""
        />
      </div>

      {/* Charts + Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* KPI Overview */}
        <div className="premium-card p-4">
          <div className="text-[13px] font-bold text-gray-800 mb-4">KPI Overview</div>
          <div className="flex items-end gap-1 h-32">
            {["M","T","W","T","F","S","S"].map((d, i) => {
              const h = [35, 55, 42, 70, 48, 30, 38][i]
              return (
                <div key={d + i} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="w-full bg-gradient-to-t from-blue-500/20 to-blue-500/60 rounded-t-md" style={{ height: `${h}%` }} />
                  <span className="text-[10px] text-gray-400 font-medium">{d}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Pipeline Donut */}
        <div className="premium-card p-4">
          <div className="text-[13px] font-bold text-gray-800 mb-4">Pipeline Overview</div>
          <PipelineDonut data={byStatusForDonut} />
        </div>

        {/* Conversion Trend */}
        <div className="premium-card p-4">
          <div className="text-[13px] font-bold text-gray-800 mb-4">Conversion Trend</div>
          <svg viewBox="0 0 200 80" className="w-full h-24">
            <defs>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,60 L30,55 L60,40 L90,45 L120,30 L150,25 L180,15 L200,10" fill="none" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
            <path d="M0,60 L30,55 L60,40 L90,45 L120,30 L150,25 L180,15 L200,10 L200,80 L0,80 Z" fill="url(#lineGrad)" />
            {[[0,60],[30,55],[60,40],[90,45],[120,30],[150,25],[180,15],[200,10]].map(([x,y],i) => (
              <circle key={i} cx={x} cy={y} r="3" fill="white" stroke="#3B82F6" strokeWidth="2" />
            ))}
          </svg>
          <div className="flex justify-between text-[10px] text-gray-400 mt-2">
            <span>May 20</span><span>May 27</span><span>Jun 3</span><span>Jun 10</span><span>Jun 17</span>
          </div>
        </div>
      </div>

      {/* Pipeline Kanban */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[14px] font-bold text-gray-800">Pipeline Board</h2>
          <span className="text-[11px] text-gray-500">{workflowItems.length} total items</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {["pending", "in_review", "awaiting_uw", "bound"].map((status) => (
            <PipelineColumn key={status} status={status} items={byStatus[status] || []} />
          ))}
        </div>
      </div>

      {/* Recent Activity + Upcoming Renewals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activity */}
        <div className="premium-card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div className="text-[13px] font-bold text-gray-800">Recent Activity</div>
            <button className="text-[11px] font-medium text-blue-600 hover:text-blue-700">View all</button>
          </div>
          <div className="divide-y divide-gray-50">
            {activities.length === 0 ? (
              <div className="px-4 py-6 text-center text-[12px] text-gray-400">No recent activity</div>
            ) : (
              activities.slice(0, 5).map((a, i) => (
                <ActivityRow
                  key={i}
                  title={a.title}
                  desc={a.description}
                  time={a.date}
                  icon={a.type === "renewal" ? <RefreshCw className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                  color={a.type === "renewal" ? "#F59E0B" : "#3B82F6"}
                />
              ))
            )}
          </div>
        </div>

        {/* Upcoming Renewals */}
        <div className="premium-card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <div className="text-[13px] font-bold text-gray-800">Upcoming Renewals</div>
            <button className="text-[11px] font-medium text-blue-600 hover:text-blue-700">View all</button>
          </div>
          <div className="px-4 py-2">
            <div className="grid grid-cols-5 gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-2">
              <span className="col-span-2">Client</span>
              <span>Policy #</span>
              <span>Renewal Date</span>
              <span className="text-right">Premium</span>
            </div>
            {upcoming.length === 0 ? (
              <div className="py-6 text-center text-[12px] text-gray-400">No upcoming renewals in the next 30 days</div>
            ) : (
              upcoming.map((r, i) => (
                <div
                  key={i}
                  className="grid grid-cols-5 gap-2 px-2 py-2.5 hover:bg-gray-50 rounded-lg transition-colors text-[12px]"
                >
                  <span className="col-span-2 font-semibold text-gray-800 truncate">{r.clientName}</span>
                  <span className="text-gray-500 font-mono truncate">{r.policyNumber || "—"}</span>
                  <span className="text-gray-600">
                    {r.expiryDate ? new Date(r.expiryDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}
                    {r.daysUntilExpiry !== undefined && (
                      <span className={`ml-1 text-[10px] font-bold ${r.daysUntilExpiry <= 7 ? "text-red-500" : "text-amber-500"}`}>
                        ({r.daysUntilExpiry}d)
                      </span>
                    )}
                  </span>
                  <span className="text-right font-semibold text-gray-700">${r.premium.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
