import AppShell from '@/components/layout/AppShell';

export const metadata = {
  title: 'Page | Casurance InsureTrac',
  description: 'Casurance Insurance CRM',
};

interface PlaceholderPageProps {
  params: {
    segment?: string;
  };
}

export default function PlaceholderPage({ params }: PlaceholderPageProps) {
  const pageName = params?.segment || 'Page';
  const titleCase = pageName
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <AppShell>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-2xl">🔨</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{titleCase}</h1>
          <p className="text-gray-600 max-w-md">
            This section is coming soon. The layout and navigation are fully functional.
          </p>
          <div className="pt-4">
            <a
              href="/dashboard"
              className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Dashboard
            </a>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
