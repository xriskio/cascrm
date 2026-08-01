import { describe, expect, it, vi } from "vitest"

const redirectMock = vi.hoisted(() =>
  vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`)
  }),
)

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

import QQCatalystSyncPage from "@/app/admin/qqcatalyst/sync/page"

describe("QQCatalyst legacy sync route", () => {
  it("redirects operators to the real import workflow", () => {
    expect(() => QQCatalystSyncPage()).toThrow("NEXT_REDIRECT:/admin/qqcatalyst/import")
    expect(redirectMock).toHaveBeenCalledWith("/admin/qqcatalyst/import")
  })
})
