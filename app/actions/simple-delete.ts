"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function deleteResource(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { success: false, message: "Unauthorized" }
  }

  console.log("Deleting resource with ID:", id)

  try {
    const { error } = await supabase.from("agency_resources").delete().eq("id", id)

    if (error) {
      console.error("Delete error:", error)
      return { success: false, message: error.message }
    }

    console.log("Resource deleted successfully")
    revalidatePath("/agency-resources")
    return { success: true }
  } catch (err) {
    console.error("Unexpected error:", err)
    return { success: false, message: "An unexpected error occurred" }
  }
}
