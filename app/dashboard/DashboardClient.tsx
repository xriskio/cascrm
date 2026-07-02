"use client"

import AppShell from "@/components/layout/AppShell"
import PremiumDashboard from "@/components/dashboard/PremiumDashboard"

export default function DashboardClient() {
  return (
    <AppShell>
      <div className="flex h-[calc(100vh-3.5rem)]">
        <div className="flex-1 overflow-y-auto">
          <PremiumDashboard />
        </div>
      </div>
    </AppShell>
  )
}
