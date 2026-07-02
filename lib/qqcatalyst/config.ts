// QQCatalyst configuration - Updated with React app patterns
// User-provided credentials:
// ClientIdentifier: 44c42186-c1b7-49ae-afd4-73d77527acc1
// ClientSecret: f3f28807-ed94-409c-9e99-6e69cbec5e3e
// Callback: https://login.qqcatalyst.com/winformcallback/completed.htm
export const QQ_CONFIG = {
  CLIENT_ID: process.env.QQ_CLIENT_ID || process.env.NEXT_PUBLIC_QQ_CLIENT_ID || process.env.QQCATALYST_CLIENT_ID || "44c42186-c1b7-49ae-afd4-73d77527acc1",
  CLIENT_SECRET: process.env.QQ_CLIENT_SECRET || process.env.QQCATALYST_CLIENT_SECRET || "f3f28807-ed94-409c-9e99-6e69cbec5e3e",
  USERNAME: process.env.QQ_USERNAME || "",
  PASSWORD: process.env.QQ_PASSWORD || "",
  TOKEN_URL: process.env.QQ_TOKEN_URL || "https://login.qqcatalyst.com/oauth/token",
  BASE_URL: process.env.QQ_BASE_URL || process.env.QQ_API_BASE || "http://api.qqcatalyst.com/v1",
  OAUTH_URL: process.env.QQ_OAUTH_URL || "https://login.qqcatalyst.com/oauth/authorize",
  // User's registered client ID
  OAUTH_CLIENT_ID: process.env.QQ_CLIENT_ID || process.env.NEXT_PUBLIC_QQ_CLIENT_ID || process.env.QQCATALYST_CLIENT_ID || "44c42186-c1b7-49ae-afd4-73d77527acc1",
}

// Validate configuration
export function validateQQConfig() {
  const missing = []

  if (!QQ_CONFIG.CLIENT_ID) missing.push("QQ_CLIENT_ID")
  if (!QQ_CONFIG.CLIENT_SECRET) missing.push("QQ_CLIENT_SECRET")
  if (!QQ_CONFIG.USERNAME) missing.push("QQ_USERNAME")
  if (!QQ_CONFIG.PASSWORD) missing.push("QQ_PASSWORD")

  if (missing.length > 0) {
    throw new Error(`Missing QQCatalyst environment variables: ${missing.join(", ")}`)
  }

  return true
}

export function getQQConfig() {
  validateQQConfig()
  return QQ_CONFIG
}

// OAuth configuration
export const OAUTH_CONFIG = {
  authUrl: "https://login.qqcatalyst.com/oauth/authorize",
  tokenUrl: "https://login.qqcatalyst.com/oauth/token",
  clientId: process.env.QQ_CLIENT_ID || process.env.NEXT_PUBLIC_QQ_CLIENT_ID || process.env.QQCATALYST_CLIENT_ID || "44c42186-c1b7-49ae-afd4-73d77527acc1",
  clientSecret: process.env.QQ_CLIENT_SECRET || process.env.QQCATALYST_CLIENT_SECRET || "f3f28807-ed94-409c-9e99-6e69cbec5e3e",
  redirectUri: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/qqcatalyst/callback`,
  scope: "read write",
}
