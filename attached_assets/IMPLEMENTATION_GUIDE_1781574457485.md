# DejavÜ AI Copilot Dashboard - Implementation Guide

## Overview
Replace your existing CasCRM / InsureTrac dashboard with a premium light-themed SaaS design featuring the DejavÜ AI Copilot assistant powered by OpenAI.

## Files Created

### 1. **Layout Components**
- **`components/layout/AppShell.tsx`**
  - Main CRM layout wrapper
  - Left sidebar with navigation
  - Top header with global search, notifications, user menu
  - Responsive design for mobile/tablet/desktop
  - All sidebar links configured per spec

### 2. **Dashboard Components**
- **`components/dashboard/PremiumDashboard.tsx`**
  - KPI cards (Total Items, Pending, Overdue, Converted, Premium MTD)
  - KPI Overview bar chart
  - Pipeline donut chart
  - Conversion trend line chart
  - Pipeline kanban board with 4 columns
  - Recent Activity section
  - Upcoming Renewals table
  - Right-side AI Copilot panel integration

### 3. **AI Assistant**
- **`components/ai/DejavuCopilot.tsx`**
  - Right sidebar AI copilot panel
  - Morning brief greeting
  - Critical alerts display
  - Recommended actions section
  - Interactive chat interface
  - Quick action buttons
  - Real-time message handling
  - Mock response generation with context awareness

### 4. **API Routes**
- **`app/api/ai/dejavu/route.ts`**
  - OpenAI-powered API endpoint
  - Accepts POST with message and context
  - System prompt: DejavÜ insurance CRM copilot
  - Returns structured response with actions and alerts
  - Extracts context from CRM tables (optional)
  - Requires: `OPENAI_API_KEY` environment variable
  - Model: Uses `OPENAI_MODEL` env or defaults to "gpt-4o-mini"

- **`app/api/alerts/route.ts`**
  - GET endpoint returning critical CRM alerts
  - Mock implementation with data structure
  - Returns alerts sorted by severity
  - Alerts include: overdue renewals, expiring policies, stale submissions, inactive clients, at-risk accounts, tasks due

### 5. **Pages**
- **`app/dashboard/page.tsx`**
  - Main dashboard page
  - Wraps PremiumDashboard in AppShell layout
  - Replaces existing dashboard

- **Placeholder pages** (use the template for all routes):
  - `/app/[page]/page.tsx` for: ai, leads, clients, policies, renewals, submissions, quotes, tasks, activities, call-log, reports/pipeline, reports/production, reports/commissions, reports/analytics, admin/users, markets, integrations, settings

### 6. **Styles**
- **`styles/globals.css`**
  - Premium utility classes (glass-card, aurora-card, glow-border, etc.)
  - Custom animations (fadeIn, slideDown, pulseGlow)
  - Smooth scrollbar styling
  - Form focus states
  - Text gradient utility

## Installation Steps

### 1. **Copy Components**
```bash
# Copy layout
cp AppShell.tsx src/components/layout/AppShell.tsx

# Copy dashboard
cp PremiumDashboard.tsx src/components/dashboard/PremiumDashboard.tsx

# Copy AI component
cp DejavuCopilot.tsx src/components/ai/DejavuCopilot.tsx
```

### 2. **Setup API Routes**
```bash
# Create DejavÜ AI route
mkdir -p src/app/api/ai/dejavu
cp api_dejavu_route.ts src/app/api/ai/dejavu/route.ts

# Create alerts route
mkdir -p src/app/api/alerts
cp api_alerts_route.ts src/app/api/alerts/route.ts
```

### 3. **Update Dashboard Page**
```bash
# Replace or update existing dashboard
cp dashboard_page.tsx src/app/dashboard/page.tsx
```

### 4. **Create Placeholder Pages**
```bash
# For each route (ai, leads, clients, etc.), create:
# src/app/[route]/page.tsx
# Use placeholder_page.tsx as the template
```

### 5. **Update Styles**
```bash
# Merge or replace globals.css
cp globals.css src/styles/globals.css
# OR append to existing globals.css
```

### 6. **Install Dependencies** (if needed)
```bash
# Already should have these in Next.js 14 app
pnpm install

# Add OpenAI SDK if not present
pnpm add openai

# Recharts for charts
pnpm add recharts

# Lucide React icons
pnpm add lucide-react
```

### 7. **Environment Variables**
Create or update `.env.local`:
```env
# OpenAI Configuration
OPENAI_API_KEY=sk-xxxxxxxxxxxx
OPENAI_MODEL=gpt-4o-mini  # or gpt-4-turbo, etc.

# Your existing variables
DATABASE_URL=...
SUPABASE_URL=...
# etc.
```

## Integration with Existing Code

### Preserve Existing Features
- ✅ All database tables remain unchanged
- ✅ All existing routes stay functional
- ✅ Supabase auth/role-based access preserved
- ✅ Existing API endpoints unmodified
- ✅ Existing actions/utilities used where available

### Connect Real Data
In `PremiumDashboard.tsx`, replace mock data with:

```typescript
// Example: Fetch real renewals
const { data: renewals } = await getRenewalsAction();
const UPCOMING_RENEWALS = renewals.map(r => ({
  client: r.client_name,
  policyNum: r.policy_number,
  renewalDate: r.renewal_date,
  premium: `$${r.annual_premium}`,
  status: r.status,
  statusColor: r.status === 'At Risk' ? 'text-orange-600' : 'text-green-600'
}));
```

### Connect Real Leads
```typescript
// In AppShell or dashboard, fetch real notification count
const { data: alerts } = await fetchAlertsAction();
const [notificationCount, setNotificationCount] = useState(alerts.length);
```

### DejavÜ API Context
Update `app/api/ai/dejavu/route.ts`:

```typescript
async function getCRMContext() {
  const [leads, renewals, submissions, clients, tasks, policies] = await Promise.all([
    getLeadsAction(),
    getRenewalsAction(),
    getSubmissionsAction(),
    getClientsAction(),
    getTasksAction(),
    getPoliciesAction()
  ]);
  
  return { leads, renewals, submissions, clients, tasks, policies };
}
```

## Key Features

### ✨ Premium UI
- Light theme with soft whites and rounded corners
- Aurora gradient accents (blue, purple, pink)
- Glassmorphic effects
- Smooth transitions and hover states
- Professional typography

### 📊 Dashboard Analytics
- 5 KPI cards with trend indicators
- Bar chart: KPI Overview (weekly)
- Pie chart: Pipeline breakdown
- Line chart: Conversion trends
- Kanban board: 4-stage pipeline
- Activity feed with 4 recent items
- Renewal table with status indicators

### 🤖 DejavÜ AI Copilot
- Powered by OpenAI (Claude integration possible)
- Right-side panel with contextual insights
- Chat interface with message history
- Quick action buttons
- Alert summaries
- Recommended daily actions
- Smart response generation based on CRM data

### 🧭 Navigation
**Sidebar Links:**
- Dashboard
- DejavÜ AI (NEW)
- Leads
- Clients
- Policies
- Renewals
- Submissions
- Quotes
- Tasks
- Activities
- Call Log

**Reports Section:**
- Pipeline
- Production
- Commissions
- Analytics

**Settings Section:**
- Users
- Markets
- Integrations
- Preferences

### 📱 Responsive Design
- Desktop: Full layout with right sidebar
- Tablet: Collapsible sidebar, full content
- Mobile: Drawer sidebar, centered content
- Touch-friendly buttons and inputs

## Testing Checklist

- [ ] `pnpm lint` - No TypeScript errors
- [ ] `pnpm build` - Build completes without errors
- [ ] Dashboard loads without errors
- [ ] All sidebar links navigate correctly
- [ ] Global search input functional
- [ ] New Submission button works
- [ ] Notifications bell shows
- [ ] User menu displays
- [ ] KPI cards render with mock data
- [ ] Charts display correctly
- [ ] Pipeline kanban board shows
- [ ] Recent activity section populates
- [ ] Upcoming renewals table displays
- [ ] DejavÜ panel renders on desktop
- [ ] Chat interface works
- [ ] Quick action buttons send messages
- [ ] OpenAI API integration works (when API key provided)
- [ ] Mobile layout responsive
- [ ] All placeholder pages load

## Customization

### Colors
Edit Tailwind colors in `tailwind.config.ts`:
- Blue: `#3b82f6` (primary)
- Purple: `#a855f7` (accent)
- Green: `#10b981` (success)
- Orange: `#f97316` (warning)
- Red: `#ef4444` (danger)

### Fonts
Update in `layout.tsx`:
```typescript
const inter = Inter({ subsets: ['latin'] });
```

### Data Refresh
Update chart/KPI intervals in `PremiumDashboard.tsx`:
```typescript
useEffect(() => {
  const interval = setInterval(() => {
    // Refetch data
  }, 30000); // 30 seconds
  return () => clearInterval(interval);
}, []);
```

## Deployment

### Vercel
```bash
pnpm build
git add .
git commit -m "Deploy DejavÜ AI Copilot Dashboard"
git push origin main
# Vercel auto-deploys
```

### Railway
```bash
# Ensure Dockerfile and railway.json are configured
# Push to GitHub and Railway auto-deploys
```

## Troubleshooting

### OpenAI API Errors
- Verify `OPENAI_API_KEY` is set in `.env.local`
- Check API key is valid at platform.openai.com
- Confirm model name is available
- Check rate limits and usage

### Chart Not Rendering
- Verify recharts is installed: `pnpm ls recharts`
- Check ResponsiveContainer parent has dimensions
- Ensure data array is not empty

### Sidebar Not Collapsing
- Check CSS transitions are enabled
- Verify Tailwind config includes transition utilities

### DejavÜ Panel Not Showing
- Panel only shows on screens `xl:` (1280px+) - change `hidden xl:block` to show on smaller screens
- Verify DejavuCopilot component is imported correctly

## Production Notes

1. **Database Queries**: Replace all mock data with real database queries
2. **Authentication**: Ensure Supabase auth middleware is applied to routes
3. **Rate Limiting**: Add rate limiting to OpenAI API route
4. **Logging**: Add logging for audit trails
5. **Error Handling**: Implement comprehensive error boundaries
6. **Caching**: Add caching for frequently accessed data
7. **Analytics**: Track user interactions and dashboard performance

## File Structure
```
src/
├── components/
│   ├── layout/
│   │   └── AppShell.tsx
│   ├── dashboard/
│   │   └── PremiumDashboard.tsx
│   └── ai/
│       └── DejavuCopilot.tsx
├── app/
│   ├── api/
│   │   ├── ai/
│   │   │   └── dejavu/
│   │   │       └── route.ts
│   │   └── alerts/
│   │       └── route.ts
│   ├── dashboard/
│   │   └── page.tsx
│   ├── [routes]/
│   │   └── page.tsx (placeholders)
│   └── layout.tsx
└── styles/
    └── globals.css
```

## Support

For issues or questions:
1. Check TypeScript errors: `pnpm lint`
2. Verify all imports are correct
3. Ensure dependencies are installed: `pnpm install`
4. Check environment variables: `cat .env.local`
5. Review browser console for client-side errors

---

**DejavÜ AI Copilot Dashboard v1.0**
Built with Next.js 14, Tailwind CSS, Recharts, Lucide Icons, and OpenAI
