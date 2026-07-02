import AppShell from '@/components/layout/AppShell';
import PremiumDashboard from '@/components/dashboard/PremiumDashboard';

export const metadata = {
  title: 'Dashboard | Casurance InsureTrac',
  description: 'Casurance Insurance CRM Dashboard',
};

export default function DashboardPage() {
  return (
    <AppShell>
      <PremiumDashboard />
    </AppShell>
  );
}
