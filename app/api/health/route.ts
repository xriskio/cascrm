import { NextResponse } from "next/server"

export const runtime = "edge"
export const dynamic = "force-dynamic"

/**
 * Lightweight healthcheck endpoint for deployment monitoring.
 * Returns 200 OK with basic status info. No auth required.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "insuretrac",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  )
}
