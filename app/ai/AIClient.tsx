"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function AIClient() {
  const router = useRouter()
  useEffect(() => {
    router.replace("/renewals")
  }, [router])
  return null
}
