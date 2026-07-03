import { createClient } from "@supabase/supabase-js"

// Initialize Supabase client with admin privileges to bypass RLS
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY

console.log("🚀 Starting renewal import...")
console.log("📊 Supabase URL:", supabaseUrl)
console.log("🔑 Service Key:", supabaseServiceKey ? "✓ Found" : "✗ Missing")

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase credentials")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function fetchCSV(url) {
  try {
    console.log(`📥 Fetching CSV from: ${url}`)
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Failed to fetch CSV: ${response.status} ${response.statusText}`)
    }

    const text = await response.text()
    console.log(`✅ CSV fetched successfully. Size: ${text.length} characters`)
    console.log("📄 First 500 characters:", text.substring(0, 500))
    return text
  } catch (error) {
    console.error("❌ Error fetching CSV:", error)
    throw error
  }
}

function parseCSV(csvText) {
  const lines = csvText.split("\n").filter((line) => line.trim())
  console.log(`📊 Total lines in CSV: ${lines.length}`)

  if (lines.length === 0) {
    throw new Error("CSV file is empty")
  }

  const headers = lines[0].split(",").map((header) => header.trim().replace(/"/g, ""))
  console.log("📋 CSV Headers:", headers)

  const rows = []
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue

    // Handle commas within quoted fields
    const row = []
    let inQuotes = false
    let currentValue = ""

    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j]

      if (char === '"') {
        inQuotes = !inQuotes
      } else if (char === "," && !inQuotes) {
        row.push(currentValue.trim().replace(/"/g, ""))
        currentValue = ""
      } else {
        currentValue += char
      }
    }

    row.push(currentValue.trim().replace(/"/g, ""))

    const rowObj = {}
    headers.forEach((header, index) => {
      if (index < row.length) {
        rowObj[header] = row[index]
      }
    })

    rows.push(rowObj)
  }

  console.log(`✅ Parsed ${rows.length} rows from CSV`)
  console.log("📄 Sample row:", rows[0])
  return rows
}

function generateRenewalId() {
  const prefix = "RNW"
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `${prefix}-${timestamp}-${random}`
}

function generateTrackingNumber() {
  const prefix = "TRK"
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `${prefix}-${timestamp}-${random}`
}

function parseDate(dateString) {
  if (!dateString) return null

  try {
    // Handle M/D/YYYY format (9/1/2024, 9/1/2025, etc.)
    const mdyyyy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
    const match = dateString.trim().match(mdyyyy)
    if (match) {
      const [_, month, day, year] = match
      const date = new Date(Number.parseInt(year), Number.parseInt(month) - 1, Number.parseInt(day))
      if (!isNaN(date.getTime())) {
        return date.toISOString().split("T")[0] // Return YYYY-MM-DD format
      }
    }

    // Fallback to general date parsing
    const date = new Date(dateString)
    if (!isNaN(date.getTime()) && date.getFullYear() > 1970) {
      return date.toISOString().split("T")[0]
    }

    console.warn(`⚠️ Could not parse date: ${dateString}`)
    return null
  } catch (error) {
    console.warn(`⚠️ Error parsing date ${dateString}:`, error)
    return null
  }
}

function parseCurrency(value) {
  if (!value) return null
  if (typeof value === "number") return value

  if (typeof value === "string") {
    // Remove currency symbols, commas, and spaces
    const cleaned = value.replace(/[$,\s]/g, "")
    const parsed = Number.parseFloat(cleaned)
    return isNaN(parsed) ? null : parsed
  }

  return null
}

function mapRenewalData(csvData) {
  console.log("🔄 Mapping renewal data...")

  return csvData.map((row, index) => {
    const renewal = {
      // Core required fields
      renewal_id: generateRenewalId(),
      tracking_number: generateTrackingNumber(),
      date_entered: new Date().toISOString().split("T")[0],
      status: "pending",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),

      // Map to actual database columns only
      client_name: `${row["Customer First Name"] || ""} ${row["Customer Last Name"] || ""}`.trim(),
      insured_name: `${row["Customer First Name"] || ""} ${row["Customer Last Name"] || ""}`.trim(),

      policy_number: row["Policy Number"] || null,
      policy_type: row["Line of Business"] || null,

      insurance_carrier: row["Writing Carrier"] || null,
      producer: row["Agent On Policy"] || null,

      // Parse dates properly
      effective_date: parseDate(row["Effective Date"]),
      expiration_date: parseDate(row["Expiration Date"])
        ? new Date(parseDate(row["Expiration Date"]) + "T00:00:00Z").toISOString()
        : null,

      // Parse financial data
      expiring_premium: parseCurrency(row["Policy Premium"]),
      expiring_commission: parseCurrency(row["Agency Commission Total"]),

      // Additional fields that exist in schema
      retail_agency_name: row["Location"] || null,
      remarketing_requested: false,
      remarketing_companies: [],
      documents: {},
    }

    // Remove null/undefined/empty values to avoid database issues
    Object.keys(renewal).forEach((key) => {
      if (renewal[key] === null || renewal[key] === undefined || renewal[key] === "") {
        delete renewal[key]
      }
    })

    if (index < 3) {
      console.log(`📄 Sample mapped renewal ${index + 1}:`, renewal)
    }

    return renewal
  })
}

async function insertRenewals(renewals) {
  console.log(`💾 Starting to insert ${renewals.length} renewals into database`)

  // Insert in smaller batches to avoid issues
  const batchSize = 25
  let totalInserted = 0
  const errors = []

  for (let i = 0; i < renewals.length; i += batchSize) {
    const batch = renewals.slice(i, i + batchSize)
    const batchNumber = Math.floor(i / batchSize) + 1
    const totalBatches = Math.ceil(renewals.length / batchSize)

    console.log(`🔄 Processing batch ${batchNumber} of ${totalBatches} (${batch.length} records)`)

    try {
      const { data, error } = await supabase.from("renewals").insert(batch).select()

      if (error) {
        console.error(`❌ Error inserting batch ${batchNumber}:`, error)
        errors.push(`Batch ${batchNumber}: ${error.message}`)
      } else {
        const insertedCount = data?.length || 0
        totalInserted += insertedCount
        console.log(`✅ Successfully inserted batch ${batchNumber}: ${insertedCount} records`)
      }
    } catch (error) {
      console.error(`❌ Exception in batch ${batchNumber}:`, error)
      errors.push(`Batch ${batchNumber}: ${error.message}`)
    }

    // Small delay between batches
    if (i + batchSize < renewals.length) {
      await new Promise((resolve) => setTimeout(resolve, 200))
    }
  }

  return { totalInserted, errors }
}

async function verifyInsert() {
  console.log("🔍 Verifying data was inserted...")

  try {
    const { data, error } = await supabase.from("renewals").select("count(*)").single()

    if (error) {
      console.error("❌ Error verifying data:", error)
      return null
    }

    console.log("📊 Total renewals in database:", data.count)
    return data.count
  } catch (error) {
    console.error("❌ Exception verifying data:", error)
    return null
  }
}

async function main() {
  try {
    console.log("🎯 === Starting Renewal Import Process ===")

    const csvUrl =
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Renewal%20Report-rYVZbQXT4nGDnCgIMjik12PKkBvLyR.csv"

    // Step 1: Fetch CSV
    const csvText = await fetchCSV(csvUrl)

    // Step 2: Parse CSV
    const csvData = parseCSV(csvText)

    // Step 3: Map data to renewal format
    const renewals = mapRenewalData(csvData)

    // Step 4: Insert renewals
    const { totalInserted, errors } = await insertRenewals(renewals)

    // Step 5: Verify insertion
    const totalCount = await verifyInsert()

    // Step 6: Report results
    console.log("\n🎉 === Import Results ===")
    console.log(`📊 Total records processed: ${renewals.length}`)
    console.log(`✅ Successfully inserted: ${totalInserted}`)
    console.log(`❌ Errors: ${errors.length}`)

    if (errors.length > 0) {
      console.log("\n⚠️ Errors encountered:")
      errors.forEach((error) => console.log(`- ${error}`))
    }

    if (totalCount !== null) {
      console.log(`\n📈 Total renewals now in database: ${totalCount}`)
    }

    console.log("\n🏁 === Import Complete ===")
  } catch (error) {
    console.error("💥 Main execution error:", error)
  }
}

// Run the import
main()
