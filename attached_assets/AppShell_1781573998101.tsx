'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import {
  Home,
  Zap,
  Users,
  Briefcase,
  FileText,
  RotateCcw,
  Send,
  CheckSquare,
  Activity,
  Phone,
  TrendingUp,
  Settings,
  Menu,
  X,
  Bell,
  Search,
  Plus,
  ChevronDown,
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
}

const SIDEBAR_LINKS = [
  { label: 'Dashboard', href: '/dashboard', icon: Home },
  { label: 'DejavÜ AI', href: '/ai', icon: Zap, badge: 'New' },
  { label: 'Leads', href: '/leads', icon: Users },
  { label: 'Clients', href: '/clients', icon: Briefcase },
  { label: 'Policies', href: '/policies', icon: FileText },
  { label: 'Renewals', href: '/renewals', icon: RotateCcw },
  { label: 'Submissions', href: '/submissions', icon: Send },
  { label: 'Quotes', href: '/quotes', icon: CheckSquare },
  { label: 'Tasks', href: '/tasks', icon: CheckSquare },
  { label: 'Activities', href: '/activities', icon: Activity },
  { label: 'Call Log', href: '/call-log', icon: Phone },
];

const REPORTS_LINKS = [
  { label: 'Pipeline', href: '/reports/pipeline', icon: TrendingUp },
  { label: 'Production', href: '/reports/production', icon: TrendingUp },
  { label: 'Commissions', href: '/reports/commissions', icon: TrendingUp },
  { label: 'Analytics', href: '/reports/analytics', icon: TrendingUp },
];

const SETTINGS_LINKS = [
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Markets', href: '/markets', icon: TrendingUp },
  { label: 'Integrations', href: '/integrations', icon: Settings },
  { label: 'Preferences', href: '/settings', icon: Settings },
];

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationCount] = useState(2);

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/');

  const SidebarLink = ({ label, href, icon: Icon, badge }: any) => (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        isActive(href)
          ? 'bg-blue-50 text-blue-600'
          : 'text-gray-700 hover:bg-gray-50'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span className="flex-1">{label}</span>
      {badge && (
        <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-600 rounded-full">
          {badge}
        </span>
      )}
    </Link>
  );

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div
        className={`flex flex-col fixed lg:static z-30 h-screen bg-white border-r border-gray-200 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-0'
        } overflow-hidden`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 p-6 border-b border-gray-200">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <div className="flex-1">
            <div className="font-bold text-gray-900">Casurance</div>
            <div className="text-xs text-gray-500">InsureTrac CRM</div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {SIDEBAR_LINKS.map((link) => (
            <SidebarLink key={link.href} {...link} />
          ))}

          {/* Reports Section */}
          <div className="pt-4 mt-4 border-t border-gray-200">
            <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Reports
            </div>
            <div className="space-y-1">
              {REPORTS_LINKS.map((link) => (
                <SidebarLink key={link.href} {...link} />
              ))}
            </div>
          </div>

          {/* Settings Section */}
          <div className="pt-4 mt-4 border-t border-gray-200">
            <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Settings
            </div>
            <div className="space-y-1">
              {SETTINGS_LINKS.map((link) => (
                <SidebarLink key={link.href} {...link} />
              ))}
            </div>
          </div>
        </nav>

        {/* Collapse Button */}
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={() => setSidebarOpen(false)}
            className="w-full flex items-center justify-center p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ChevronDown className="w-4 h-4 rotate-90" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-gray-200 bg-white px-6 flex items-center justify-between sticky top-0 z-20">
          {/* Left */}
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="text-sm font-semibold text-gray-900">
              {pathname === '/dashboard' && 'Dashboard'}
              {pathname === '/ai' && 'DejavÜ AI Assistant'}
              {pathname?.startsWith('/leads') && 'Leads'}
              {pathname?.startsWith('/clients') && 'Clients'}
              {pathname?.startsWith('/policies') && 'Policies'}
              {pathname?.startsWith('/renewals') && 'Renewals'}
              {pathname?.startsWith('/submissions') && 'Submissions'}
              {pathname?.startsWith('/quotes') && 'Quotes'}
              {pathname?.startsWith('/tasks') && 'Tasks'}
              {pathname?.startsWith('/activities') && 'Activities'}
              {pathname?.startsWith('/call-log') && 'Call Log'}
              {pathname?.startsWith('/reports') && 'Reports'}
              {pathname?.startsWith('/admin') && 'Admin'}
              {pathname?.startsWith('/markets') && 'Markets'}
              {pathname?.startsWith('/integrations') && 'Integrations'}
              {pathname?.startsWith('/settings') && 'Settings'}
            </div>
            <div className="text-xs text-gray-500">
              {new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          </div>

          {/* Center - Global Search */}
          <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Global Search..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded border border-gray-200">
                ⌘ K
              </kbd>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-4">
            {/* New Submission */}
            <button
              onClick={() => router.push('/submissions/new')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Submission
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {/* Notification Bell */}
            <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              {notificationCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </button>

            {/* User Menu */}
            <button className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center text-white font-bold text-sm">
                W
              </div>
              <span className="text-sm font-medium text-gray-700">Wael M.</span>
              <span className="text-xs text-gray-500">Admin</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto bg-white">
          {children}
        </main>
      </div>
    </div>
  );
}
