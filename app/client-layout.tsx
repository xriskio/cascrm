"use client"

import type React from "react"

import { usePathname } from "next/navigation"
import { TopNavigation } from "@/components/top-navigation"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  const isAuthPage = pathname?.startsWith("/login") || pathname?.startsWith("/auth")

  if (isAuthPage) {
    return <>{children}</>
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <TopNavigation />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
