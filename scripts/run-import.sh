#!/bin/bash

set -euo pipefail

: "${SUPABASE_URL:?SUPABASE_URL must be set}"
: "${SUPABASE_SERVICE_KEY:?SUPABASE_SERVICE_KEY must be set}"

echo "🚀 Starting renewal import process..."
echo "📊 Supabase URL: $SUPABASE_URL"
echo "🔑 Service Key: [REDACTED]"

# Run the import script
node scripts/import-renewals-complete.js
