import { createClient } from "@supabase/supabase-js"

// This file should ONLY be imported in server components or server actions
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error("Missing Supabase environment variables")
}

// Create a single instance of the supabase admin client
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

// Guard: service role must only be used server-side
if (typeof window !== "undefined") {
  console.error("SECURITY: supabaseAdmin was imported in client-side code. This is a critical security violation.")
  throw new Error("supabaseAdmin cannot be used on the client side")
}
