import { describe, expect, it } from "vitest"
import { getDuplicateRenewalIds } from "@/lib/renewals/dedupe"

describe("getDuplicateRenewalIds", () => {
  it("does not treat renewals with missing policy numbers as duplicates", () => {
    const duplicates = getDuplicateRenewalIds([
      { id: "newest", policy_number: null, insured_name: "Acme Trucking" },
      { id: "older", policy_number: "", insured_name: "Acme Trucking" },
      { id: "oldest", policy_number: "   ", insured_name: "Acme Trucking" },
    ])

    expect(duplicates).toEqual([])
  })

  it("does not treat renewals with missing insured names as duplicates", () => {
    const duplicates = getDuplicateRenewalIds([
      { id: "newest", policy_number: "POL-123", insured_name: null, named_insured: null, client_name: null },
      { id: "older", policy_number: "POL-123", insured_name: "", named_insured: "  ", client_name: undefined },
    ])

    expect(duplicates).toEqual([])
  })

  it("uses insured_name or named_insured when identifying true duplicates", () => {
    const duplicates = getDuplicateRenewalIds([
      { id: "keep-newest", policy_number: " POL-123 ", insured_name: "Acme Trucking" },
      { id: "delete-older", policy_number: "pol-123", named_insured: " acme trucking " },
      { id: "keep-different-insured", policy_number: "POL-123", insured_name: "Beta Logistics" },
      { id: "keep-different-policy", policy_number: "POL-456", insured_name: "Acme Trucking" },
    ])

    expect(duplicates).toEqual(["delete-older"])
  })

  it("falls back to legacy client_name only when current insured fields are absent", () => {
    const duplicates = getDuplicateRenewalIds([
      { id: "keep-newest", policy_number: "POL-789", client_name: "Legacy Client" },
      { id: "delete-older", policy_number: "POL-789", client_name: "legacy client" },
    ])

    expect(duplicates).toEqual(["delete-older"])
  })
})
