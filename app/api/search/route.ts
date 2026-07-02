import { NextRequest, NextResponse } from "next/server"
import { globalSearch } from "@/app/actions/global-search-actions"
import { requireAuth } from "@/lib/auth/api-auth"

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [], query: "" })
    }

    const results = await globalSearch(query.trim())
    return NextResponse.json({ results, query: query.trim() })
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json({ results: [], error: "Search failed" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const body = await request.json()
    const { query } = body

    if (!query || typeof query !== "string" || query.trim().length < 2) {
      return NextResponse.json(
        { error: "Query must be at least 2 characters" },
        { status: 400 }
      )
    }

    const results = await globalSearch(query.trim())
    return NextResponse.json(results)
  } catch (error) {
    console.error("Search API error:", error)
    return NextResponse.json(
      { error: "An error occurred while searching" },
      { status: 500 }
    )
  }
}
