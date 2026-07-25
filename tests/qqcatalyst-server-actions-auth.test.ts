import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  getAllClientFiles,
  getAllPolicyFiles,
  getClientFiles,
  getPolicyFiles,
  refreshClientFiles,
} from "@/app/actions/client-files-actions"
import { getContactAccountInfo, refreshContactAccountInfo } from "@/app/actions/contact-account-actions"
import { getCustomerDetailSummary, storeCustomerDetails } from "@/app/actions/customer-detail-actions"

const mockRequireServerActionAuth = vi.hoisted(() => vi.fn())
const mockFetchContactFiles = vi.hoisted(() => vi.fn())
const mockFetchAllContactFiles = vi.hoisted(() => vi.fn())
const mockFetchPolicyFiles = vi.hoisted(() => vi.fn())
const mockFetchAllPolicyFiles = vi.hoisted(() => vi.fn())
const mockFetchContactAccountInfo = vi.hoisted(() => vi.fn())
const mockFetchCustomerDetailSummary = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())
const mockRevalidatePath = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/server-action-auth", () => ({
  requireServerActionAuth: mockRequireServerActionAuth,
}))

vi.mock("@/lib/qqcatalyst/api", () => ({
  fetchContactFiles: mockFetchContactFiles,
  fetchAllContactFiles: mockFetchAllContactFiles,
  fetchPolicyFiles: mockFetchPolicyFiles,
  fetchAllPolicyFiles: mockFetchAllPolicyFiles,
  fetchContactAccountInfo: mockFetchContactAccountInfo,
  fetchCustomerDetailSummary: mockFetchCustomerDetailSummary,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}))

describe("QQCatalyst server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRequireServerActionAuth.mockRejectedValue(new Error("Unauthorized"))
  })

  it("blocks unauthenticated client file reads before QQCatalyst calls", async () => {
    await expect(
      getClientFiles({ contactId: "contact-1", dlFileType: "All", pageNumber: 1, pageSize: 20 }),
    ).rejects.toThrow("Unauthorized")
    await expect(getAllClientFiles({ contactId: "contact-1", dlFileType: "All" })).rejects.toThrow("Unauthorized")
    await expect(
      getPolicyFiles({ contactId: "contact-1", policyId: "policy-1", dlFileType: "All" }),
    ).rejects.toThrow("Unauthorized")
    await expect(
      getAllPolicyFiles({ contactId: "contact-1", policyId: "policy-1", dlFileType: "All" }),
    ).rejects.toThrow("Unauthorized")

    expect(mockFetchContactFiles).not.toHaveBeenCalled()
    expect(mockFetchAllContactFiles).not.toHaveBeenCalled()
    expect(mockFetchPolicyFiles).not.toHaveBeenCalled()
    expect(mockFetchAllPolicyFiles).not.toHaveBeenCalled()
  })

  it("blocks unauthenticated client file refresh side effects", async () => {
    await expect(refreshClientFiles("client-1")).rejects.toThrow("Unauthorized")

    expect(mockRevalidatePath).not.toHaveBeenCalled()
  })

  it("blocks unauthenticated account info reads before cache or QQCatalyst calls", async () => {
    await expect(getContactAccountInfo("contact-1")).rejects.toThrow("Unauthorized")
    await expect(refreshContactAccountInfo("contact-1")).rejects.toThrow("Unauthorized")

    expect(mockCreateClient).not.toHaveBeenCalled()
    expect(mockFetchContactAccountInfo).not.toHaveBeenCalled()
  })

  it("blocks unauthenticated customer detail reads and writes before side effects", async () => {
    await expect(getCustomerDetailSummary("customer-1")).rejects.toThrow("Unauthorized")
    await expect(storeCustomerDetails("customer-1", { name: "Example" })).rejects.toThrow("Unauthorized")

    expect(mockCreateClient).not.toHaveBeenCalled()
    expect(mockFetchCustomerDetailSummary).not.toHaveBeenCalled()
  })
})
