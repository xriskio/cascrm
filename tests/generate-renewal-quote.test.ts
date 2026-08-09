import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mockRequireRoleServerAction = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())
const mockFrom = vi.hoisted(() => vi.fn())
const mockUpdate = vi.hoisted(() => vi.fn())
const mockEq = vi.hoisted(() => vi.fn())
const mockSelect = vi.hoisted(() => vi.fn())
const mockSingle = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/helpers", () => ({
  requireRoleServerAction: mockRequireRoleServerAction,
}))

vi.mock("@/lib/supabase", () => ({
  createClient: mockCreateClient,
}))

import { generateRenewalQuote } from "@/app/actions/generateRenewalQuote"

describe("generateRenewalQuote", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    vi.spyOn(Date, "now").mockReturnValue(1234567890)
    vi.spyOn(Math, "random").mockReturnValue(0.456)

    mockRequireRoleServerAction.mockResolvedValue({ id: "agent-1" })
    mockSingle.mockResolvedValue({
      data: { id: "renewal-1", quote_number: "RQ-1234567890-456" },
      error: null,
    })
    mockSelect.mockReturnValue({ single: mockSingle })
    mockEq.mockReturnValue({ select: mockSelect })
    mockUpdate.mockReturnValue({ eq: mockEq })
    mockFrom.mockReturnValue({ update: mockUpdate })
    mockCreateClient.mockReturnValue({ from: mockFrom })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })

  it("rejects non-agent callers before creating a service-role client", async () => {
    mockRequireRoleServerAction.mockRejectedValue(new Error("Forbidden: Requires agent role"))

    const result = await generateRenewalQuote("renewal-1", { premium: 1000 })

    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("agent")
    expect(mockCreateClient).not.toHaveBeenCalled()
    expect(mockFrom).not.toHaveBeenCalled()
    expect(result).toEqual({
      success: false,
      error: "Forbidden: Requires agent role",
      data: null,
    })
  })

  it("allows agents to update quote metadata for the requested renewal", async () => {
    const quoteData = { premium: 1000, carrier: "Test Carrier" }

    const result = await generateRenewalQuote("renewal-1", quoteData)

    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("agent")
    expect(mockCreateClient).toHaveBeenCalledWith({ useServiceRole: true })
    expect(mockFrom).toHaveBeenCalledWith("renewals")
    expect(mockEq).toHaveBeenCalledWith("id", "renewal-1")
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        quote_number: "RQ-1234567890-456",
        quote_data: quoteData,
      })
    )
    expect(result).toEqual({
      success: true,
      quoteNumber: "RQ-1234567890-456",
      data: { id: "renewal-1", quote_number: "RQ-1234567890-456" },
    })
  })
})
