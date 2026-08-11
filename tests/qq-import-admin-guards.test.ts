import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const repoRoot = path.resolve(__dirname, "..")

const credentialedImportRoutes = [
  "app/api/import-qq-minimal/route.ts",
  "app/api/qq-import-complete/route.ts",
  "app/api/qq-import-extended/route.ts",
  "app/api/qq-import-renewal/route.ts",
  "app/api/qqcatalyst/clients/import-simple/route.ts",
  "app/api/qqcatalyst/contacts/import/route.ts",
  "app/api/qqcatalyst/import-all/route.ts",
  "app/api/qqcatalyst/policies/import/route.ts",
  "app/api/qqcatalyst/renewals/import-filtered/route.ts",
]

describe("credentialed QQ import routes", () => {
  it.each(credentialedImportRoutes)("%s requires admin authorization before importing", (routePath) => {
    const source = readFileSync(path.join(repoRoot, routePath), "utf8")

    expect(source).toContain("requireAdmin")
    expect(source).toContain("await requireAdmin(request)")
    expect(source).not.toContain("await requireAuth(request)")
  })
})
