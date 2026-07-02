"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Target,
  Zap,
  Brain,
  BarChart3,
  PieChart,
  Activity,
  AlertTriangle,
  Loader2,
} from "lucide-react"

interface AIInsightsPanelProps {
  submissions: any[]
}

export function AIInsightsPanel({ submissions }: AIInsightsPanelProps) {
  const [insights, setInsights] = useState<{
    conversionRate: number
    avgProcessingTime: number
    totalPending: number
    totalBound: number
    totalDeclined: number
    trendDirection: string
    actionCount: number
    loading: boolean
  }>({
    conversionRate: 0,
    avgProcessingTime: 0,
    totalPending: 0,
    totalBound: 0,
    totalDeclined: 0,
    trendDirection: "up",
    actionCount: 0,
    loading: true,
  })

  useEffect(() => {
    if (!submissions || submissions.length === 0) {
      setInsights((prev) => ({ ...prev, loading: false }))
      return
    }

    const total = submissions.length
    const bound = submissions.filter((s) => s.status === "bound" || s.status === "completed").length
    const declined = submissions.filter((s) => s.status === "declined").length
    const pending = submissions.filter((s) => s.status === "pending" || s.status === "in_review" || s.status === "awaiting_uw").length
    const conversionRate = total > 0 ? Math.round((bound / total) * 100) : 0

    // Calculate average days since creation for pending items
    const now = Date.now()
    const pendingItems = submissions.filter((s) => s.status === "pending" || s.status === "in_review" || s.status === "awaiting_uw")
    const avgDays = pendingItems.length > 0
      ? Math.round(
          pendingItems.reduce((sum, s) => {
            const created = s.created_at ? new Date(s.created_at).getTime() : now
            return sum + (now - created) / (1000 * 60 * 60 * 24)
          }, 0) / pendingItems.length
        )
      : 0

    // Stale submissions (>7 days)
    const staleCount = pendingItems.filter((s) => {
      const created = s.created_at ? new Date(s.created_at).getTime() : now
      return (now - created) / (1000 * 60 * 60 * 24) > 7
    }).length

    setInsights({
      conversionRate,
      avgProcessingTime: avgDays,
      totalPending: pending,
      totalBound: bound,
      totalDeclined: declined,
      trendDirection: conversionRate > 50 ? "up" : "down",
      actionCount: staleCount,
      loading: false,
    })
  }, [submissions])

  if (insights.loading) {
    return (
      <div className="flex items-center gap-2 text-gray-500 py-8">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Analyzing submissions...</span>
      </div>
    )
  }

  if (!submissions || submissions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No submission data available for insights.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Conversion Rate */}
      <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-green-800">
            <Brain className="h-5 w-5" />
            Conversion Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-green-900">{insights.conversionRate}%</span>
              {insights.trendDirection === "up" ? (
                <TrendingUp className="h-5 w-5 text-green-600" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-500" />
              )}
            </div>
            <p className="text-sm text-green-700">
              {insights.totalBound} bound / {insights.totalDeclined} declined
            </p>
            <Badge className="bg-green-100 text-green-800 border-green-300">
              {insights.totalPending} pending
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Processing Time */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Clock className="h-5 w-5" />
            Avg Time in Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-blue-900">{insights.avgProcessingTime} days</span>
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-sm text-blue-700">
              For {insights.totalPending} pending items
            </p>
            <Badge className="bg-blue-100 text-blue-800 border-blue-300">
              {insights.avgProcessingTime > 7 ? "Needs Attention" : "On Track"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Health */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-purple-800">
            <Target className="h-5 w-5" />
            Portfolio Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-purple-900">
                {insights.conversionRate >= 60 ? "Good" : insights.conversionRate >= 30 ? "Fair" : "At Risk"}
              </span>
              <Activity className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-sm text-purple-700">
              {submissions.length} total submissions tracked
            </p>
            <Badge className="bg-purple-100 text-purple-800 border-purple-300">
              {Math.round((insights.totalBound / Math.max(submissions.length, 1)) * 100)}% bound rate
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Pending Items */}
      <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-orange-800">
            <Zap className="h-5 w-5" />
            Pending Items
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-orange-900">{insights.totalPending}</span>
              <BarChart3 className="h-5 w-5 text-orange-600" />
            </div>
            <p className="text-sm text-orange-700">
              {insights.actionCount} stale (&gt;7 days)
            </p>
            <Badge className="bg-orange-100 text-orange-800 border-orange-300">
              {insights.totalPending > 0 ? `${Math.round((insights.actionCount / Math.max(insights.totalPending, 1)) * 100)}% need action` : "All clear"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Submission Volume */}
      <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-teal-800">
            <PieChart className="h-5 w-5" />
            Submission Volume
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-teal-900">{submissions.length}</span>
              <TrendingUp className="h-5 w-5 text-teal-600" />
            </div>
            <p className="text-sm text-teal-700">
              {insights.totalBound} bound, {insights.totalDeclined} declined
            </p>
            <Badge className="bg-teal-100 text-teal-800 border-teal-300">
              {insights.totalPending} active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Action Required */}
      <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-red-800">
            <AlertTriangle className="h-5 w-5" />
            Action Required
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-red-900">{insights.actionCount}</span>
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <p className="text-sm text-red-700">
              Stale submissions over 7 days
            </p>
            <Button
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => window.location.href = "/submissions"}
            >
              Review Now
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
