/**
 * PLACEHOLDER PAGE TEMPLATE
 * 
 * Copy this file for all routes listed below.
 * Update the page name in the component.
 * 
 * Routes needing placeholder pages:
 * - src/app/ai/page.tsx (DejavÜ AI Assistant page)
 * - src/app/leads/page.tsx
 * - src/app/clients/page.tsx
 * - src/app/policies/page.tsx
 * - src/app/renewals/page.tsx
 * - src/app/submissions/page.tsx
 * - src/app/quotes/page.tsx
 * - src/app/tasks/page.tsx
 * - src/app/activities/page.tsx
 * - src/app/call-log/page.tsx
 * - src/app/reports/pipeline/page.tsx
 * - src/app/reports/production/page.tsx
 * - src/app/reports/commissions/page.tsx
 * - src/app/reports/analytics/page.tsx
 * - src/app/admin/users/page.tsx
 * - src/app/markets/page.tsx
 * - src/app/integrations/page.tsx
 * - src/app/settings/page.tsx
 * - src/app/submissions/new/page.tsx (New Submission form)
 */

import AppShell from '@/components/layout/AppShell';

export const metadata = {
  title: '[PageName] | Casurance InsureTrac',
  description: 'Casurance Insurance CRM',
};

interface PageProps {
  params?: Record<string, string>;
  searchParams?: Record<string, string | string[]>;
}

export default function PlaceholderPage(props: PageProps) {
  const pageName = 'PageName'; // CHANGE THIS FOR EACH PAGE

  return (
    <AppShell>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-2xl">🔨</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{pageName}</h1>
          <p className="text-gray-600 max-w-md">
            This section is coming soon. The layout and navigation are fully functional.
          </p>
          <div className="pt-4">
            <a
              href="/dashboard"
              className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Back to Dashboard
            </a>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

/**
 * EXAMPLE PAGES TO CREATE:
 * 
 * 1. src/app/ai/page.tsx
 *    Change pageName to "DejavÜ AI Assistant"
 *    Icon: 🤖
 * 
 * 2. src/app/leads/page.tsx
 *    Change pageName to "Leads"
 *    Icon: 👥
 * 
 * 3. src/app/clients/page.tsx
 *    Change pageName to "Clients"
 *    Icon: 🏢
 * 
 * 4. src/app/policies/page.tsx
 *    Change pageName to "Policies"
 *    Icon: 📄
 * 
 * 5. src/app/renewals/page.tsx
 *    Change pageName to "Renewals"
 *    Icon: 🔄
 * 
 * 6. src/app/submissions/page.tsx
 *    Change pageName to "Submissions"
 *    Icon: 📬
 * 
 * 7. src/app/quotes/page.tsx
 *    Change pageName to "Quotes"
 *    Icon: 💬
 * 
 * 8. src/app/tasks/page.tsx
 *    Change pageName to "Tasks"
 *    Icon: ✓
 * 
 * 9. src/app/activities/page.tsx
 *    Change pageName to "Activities"
 *    Icon: 📊
 * 
 * 10. src/app/call-log/page.tsx
 *     Change pageName to "Call Log"
 *     Icon: 📞
 * 
 * 11. src/app/reports/pipeline/page.tsx
 *     Change pageName to "Pipeline Report"
 *     Icon: 📈
 * 
 * 12. src/app/reports/production/page.tsx
 *     Change pageName to "Production Report"
 *     Icon: 📊
 * 
 * 13. src/app/reports/commissions/page.tsx
 *     Change pageName to "Commissions Report"
 *     Icon: 💰
 * 
 * 14. src/app/reports/analytics/page.tsx
 *     Change pageName to "Analytics"
 *     Icon: 📉
 * 
 * 15. src/app/admin/users/page.tsx
 *     Change pageName to "User Management"
 *     Icon: 👤
 * 
 * 16. src/app/markets/page.tsx
 *     Change pageName to "Markets"
 *     Icon: 🌍
 * 
 * 17. src/app/integrations/page.tsx
 *     Change pageName to "Integrations"
 *     Icon: 🔗
 * 
 * 18. src/app/settings/page.tsx
 *     Change pageName to "Settings"
 *     Icon: ⚙️
 * 
 * 19. src/app/submissions/new/page.tsx
 *     Change pageName to "New Submission"
 *     Icon: ➕
 * 
 * QUICK SCRIPT TO CREATE ALL PAGES:
 * 
 * for page in ai leads clients policies renewals submissions quotes tasks activities call-log; do
 *   mkdir -p "src/app/$page"
 *   cp placeholder_page.tsx "src/app/$page/page.tsx"
 * done
 * 
 * mkdir -p src/app/reports/{pipeline,production,commissions,analytics}
 * for report in pipeline production commissions analytics; do
 *   cp placeholder_page.tsx "src/app/reports/$report/page.tsx"
 * done
 * 
 * mkdir -p src/app/admin/users
 * cp placeholder_page.tsx "src/app/admin/users/page.tsx"
 * 
 * mkdir -p src/app/{markets,integrations,settings}
 * cp placeholder_page.tsx "src/app/markets/page.tsx"
 * cp placeholder_page.tsx "src/app/integrations/page.tsx"
 * cp placeholder_page.tsx "src/app/settings/page.tsx"
 * 
 * mkdir -p src/app/submissions/new
 * cp placeholder_page.tsx "src/app/submissions/new/page.tsx"
 */
