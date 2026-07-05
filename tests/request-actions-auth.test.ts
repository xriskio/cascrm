import { describe, it, expect, vi, beforeEach } from "vitest"
import { createServiceRequest, getServiceRequests } from "@/app/actions/service-request-actions"
import { createDocumentRequest, getDocumentRequests } from "@/app/actions/document-request-actions"

const mockCreateClient = vi.hoisted(() => vi.fn())
const mockRequireAuthServerAction = vi.hoisted(() => vi.fn())
const mockRequireRoleServerAction = vi.hoisted(() => vi.fn())

vi.mock("@/lib/supabase", () => ({
  createClient: mockCreateClient,
}))

vi.mock("@/lib/auth/helpers", () => ({
  requireAuthServerAction: mockRequireAuthServerAction,
  requireRoleServerAction: mockRequireRoleServerAction,
}))

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}))

describe("request action authorization", () => {
  beforeEach(() => {
    mockCreateClient.mockReset()
    mockRequireAuthServerAction.mockReset()
    mockRequireRoleServerAction.mockReset()
  })

  it("requires authentication before creating a service request with the service role", async () => {
    mockRequireAuthServerAction.mockRejectedValue(new Error("Unauthorized"))

    const result = await createServiceRequest({
      type: "endorsements",
      clientName: "Acme Co",
      policyNumber: "POL-1",
      effectiveDate: "2026-07-05",
      description: "Update policy",
      urgency: "normal",
      specificData: "{}",
    })

    expect(result).toEqual({ success: false, error: "An unexpected error occurred" })
    expect(mockRequireAuthServerAction).toHaveBeenCalledOnce()
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("requires agent access before listing service requests with the service role", async () => {
    mockRequireRoleServerAction.mockRejectedValue(new Error("Forbidden"))

    const result = await getServiceRequests()

    expect(result).toEqual({ success: false, error: "An unexpected error occurred" })
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("agent")
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("requires agent access before creating document requests with the service role", async () => {
    mockRequireRoleServerAction.mockRejectedValue(new Error("Forbidden"))

    const result = await createDocumentRequest({
      clientName: "Acme Co",
      policyType: "Auto",
      documentType: "Driver list",
      dueDate: "2026-07-05",
    })

    expect(result).toEqual({ success: false, error: "An unexpected error occurred" })
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("agent")
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("requires agent access before listing document requests with the service role", async () => {
    mockRequireRoleServerAction.mockRejectedValue(new Error("Forbidden"))

    const result = await getDocumentRequests()

    expect(result).toEqual({ success: false, error: "An unexpected error occurred" })
    expect(mockRequireRoleServerAction).toHaveBeenCalledWith("agent")
    expect(mockCreateClient).not.toHaveBeenCalled()
  })
})
