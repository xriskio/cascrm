import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"

const mockRequireRoleServerAction = vi.hoisted(() => vi.fn())
const mockCreateServiceClient = vi.hoisted(() => vi.fn())
const mockCreateServerClient = vi.hoisted(() => vi.fn())
const mockRevalidatePath = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/helpers", () => ({
  requireRoleServerAction: mockRequireRoleServerAction,
}))

vi.mock("@/lib/supabase", () => ({
  createClient: mockCreateServiceClient,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateServerClient,
}))

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}))

function createServiceRoleSupabaseMock() {
  return {
    from: vi.fn(),
    rpc: vi.fn(),
  }
}

describe("admin-only server actions", () => {
  beforeEach(() => {
    vi.resetModules()
    mockRequireRoleServerAction.mockReset()
    mockCreateServiceClient.mockReset()
    mockCreateServerClient.mockReset()
    mockRevalidatePath.mockReset()
    mockRequireRoleServerAction.mockRejectedValue(new Error("Forbidden: Requires admin role"))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("blocks cleanup mutations before issuing service-role deletes", async () => {
    const serviceRoleSupabase = createServiceRoleSupabaseMock()
    mockCreateServiceClient.mockReturnValue(serviceRoleSupabase)

    const { deleteAllClientRelatedData } = await import("@/app/actions/cleanup-actions")

    await expect(deleteAllClientRelatedData()).rejects.toThrow("Requires admin role")
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("admin")
    expect(serviceRoleSupabase.from).not.toHaveBeenCalled()
  })

  it("blocks bulk renewal deletes before issuing service-role deletes", async () => {
    const serviceRoleSupabase = createServiceRoleSupabaseMock()
    mockCreateServiceClient.mockReturnValue(serviceRoleSupabase)

    const { deleteAllRenewals } = await import("@/app/actions/bulk-renewal-actions")

    await expect(deleteAllRenewals()).rejects.toThrow("Requires admin role")
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("admin")
    expect(serviceRoleSupabase.from).not.toHaveBeenCalled()
  })

  it("blocks manual token reads before creating a Supabase client", async () => {
    const { getActiveToken } = await import("@/app/actions/manual-token-actions")

    await expect(getActiveToken()).rejects.toThrow("Requires admin role")
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("admin")
    expect(mockCreateServerClient).not.toHaveBeenCalled()
  })

  it("blocks manual token tests before making QQCatalyst network calls", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)
    const { testQQToken } = await import("@/app/actions/manual-token-actions")

    await expect(testQQToken("candidate-token")).rejects.toThrow("Requires admin role")
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("admin")
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("blocks QQCatalyst token listing before creating a Supabase client", async () => {
    const { getQQCatalystTokens } = await import("@/app/actions/qqcatalyst-token-actions")

    await expect(getQQCatalystTokens()).rejects.toThrow("Requires admin role")
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("admin")
    expect(mockCreateServerClient).not.toHaveBeenCalled()
  })

  it("blocks admin pages at the shared layout boundary", async () => {
    const { default: AdminLayout } = await import("@/app/admin/layout")

    await expect(AdminLayout({ children: null })).rejects.toThrow("Requires admin role")
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("admin")
  })
})
