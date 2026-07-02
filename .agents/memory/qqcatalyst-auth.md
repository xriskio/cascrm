---
name: QQCatalyst OAuth and API access
description: How to authenticate and which endpoints work for fetching policies — updated July 2026
---

## Token Acquisition

QQCatalyst's OAuth endpoint (`https://login.qqcatalyst.com/oauth/token`) accepts both `client_credentials` and `authorization_code` grant types.

- `password` grant → `400 Bad Request`
- `authorization_code` grant → `200 OK`, returns user-scoped `access_token` (requires user login at QQ login page)
- `client_credentials` grant → `200 OK`, returns machine token with **no user context**

**All auth code in the app now sends `client_id`/`client_secret` in the POST body** (matching the official reference app's pattern). The old `Authorization: Basic {base64}` header approach also works but the body-param pattern is the reference standard.

## Data Endpoint Access

`client_credentials` tokens return `"User cannot be identified"` on data endpoints because they have no user context.

**The solution:** The app now supports a proper OAuth 2.0 `authorization_code` flow:
1. User clicks "Connect to QQCatalyst" → redirected to QQ login page
2. User logs in and authorizes → QQ redirects back with a `code`
3. Callback exchanges `code` for a **user-scoped token** and saves it to Supabase (`qqcatalyst_tokens` id=`oauth-session`)
4. All API calls in `lib/qqcatalyst/api-enhanced.ts` use this stored token first

## Token Priority (api-enhanced.ts)
1. **OAuth session token** from Supabase (`qqcatalyst_tokens` where `id='oauth-session'`)
2. **Static bearer token** from `QQCATALYST_BEARER_TOKEN` env var
3. **client_credentials** machine token (fallback, may fail on data endpoints)

## Correct API endpoint for policies
`GET {QQCATALYST_API_URL}/Policies/LastModifiedCreated?startDate=...&endDate=...&pageNumber=...&pageSize=500`

Response shape: `{ Data: [...], PagesTotal: N, TotalItems: N, IsSuccess: true }`

Policy field names (PascalCase): PolicyId, PolicyNumber, CustomerName, ExpirationDate, EffectiveDate, LOB, WritingCarrier, TotalPremium, AgentName