import { describe, it, expect, vi, beforeEach } from "vitest"
import { getUserRole } from "@/lib/auth/helpers"

const mockCreateServerClient = vi.hoisted(() => vi.fn())
const mockCookies = vi.hoisted(() =>
  vi.fn().mockResolvedValue({
    getAll: vi.fn(() => []),
    set: vi.fn(),
  })
)

vi.mock("@supabase/ssr", () => ({
  createServerClient: mockCreateServerClient,
}))

vi.mock("next/headers", () => ({
  cookies: mockCookies,
}))

describe("getUserRole", () => {
  beforeEach(() => {
    mockCreateServerClient.mockReset()
    mockCookies.mockClear()
  })

  it("uses the server-maintained users table role instead of auth metadata", async () => {
    const authGetUser = vi.fn().mockResolvedValue({
      data: { user: { id: "user-123", user_metadata: { role: "admin" } } },
      error: null,
    })

    mockCreateServerClient.mockReturnValue({
      auth: { getUser: authGetUser },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: { role: "user" } }),
          }),
        }),
      }),
    })

    await expect(getUserRole("user-123")).resolves.toBe("user")
    expect(authGetUser).not.toHaveBeenCalled()
  })
})
