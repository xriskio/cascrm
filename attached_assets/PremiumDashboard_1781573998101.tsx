'use client';

import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle2,
  DollarSign,
  BarChart3,
  PieChart,
  LineChart as LineChartIcon,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { LineChart, Line, PieChart as PieChartIcon, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import DejavuCopilot from '../ai/DejavuCopilot';

// Mock data - replace with real data from actions/API
const KPI_DATA = {
  totalItems: 347,
  totalItemsChange: 12,
  pending: 24,
  overdue: 3,
  converted: 89,
  premiumMTD: 126430,
  premiumChange: 18,
};

const KPI_OVERVIEW_DATA = [
  { name: 'M', value: 120 },
  { name: 'T', value: 150 },
  { name: 'W', value: 140 },
  { name: 'T', value: 180 },
  { name: 'F', value: 160 },
  { name: 'S', value: 190 },
  { name: 'S', value: 210 },
];

const PIPELINE_DATA = [
  { name: 'Pending', value: 113, percentage: 32, color: '#3b82f6' },
  { name: 'In Review', value: 44, percentage: 11, color: '#f97316' },
  { name: 'Awaiting UW', value: 70, percentage: 20, color: '#6366f1' },
  { name: 'Bound', value: 120, percentage: 37, color: '#10b981' },
];

const CONVERSION_TREND_DATA = [
  { date: 'May 20', value: 45 },
  { date: 'May 27', value: 52 },
  { date: 'Jun 3', value: 48 },
  { date: 'Jun 10', value: 61 },
  { date: 'Jun 17', value: 75 },
];

const PIPELINE_ITEMS = [
  {
    stage: 'Pending',
    count: 11,
    items: [
      { name: 'GreenBoss Services', daysOld: '14d', icon: '🟢' },
      { name: 'Metro Unlimited', daysOld: '22d', icon: '🟢' },
    ],
  },
  {
    stage: 'In Review',
    count: 4,
    items: [
      { name: 'Sierra Summit Ventures', daysOld: '8d', icon: '🟠' },
      { name: 'Evergreen Landscaping', daysOld: '5d', icon: '🟠' },
    ],
  },
  {
    stage: 'Awaiting UW',
    count: 7,
    items: [
      { name: '3M & B LLC', daysOld: '12d', icon: '🟣' },
      { name: 'Sunrise Hotel Group', daysOld: '5d', icon: '🟣' },
    ],
  },
  {
    stage: 'Bound',
    count: 28,
    items: [
      { name: 'Alaska Trucking Co', daysOld: 'Active', icon: '🟢' },
      { name: 'Pinewood Builders', daysOld: 'Active', icon: '🟢' },
    ],
  },
];

const RECENT_ACTIVITY = [
  {
    company: 'GreenBoss Services',
    action: 'Moved to In Review',
    timeAgo: '2m ago',
    icon: '🏢',
  },
  {
    company: 'Sierra Summit Ventures',
    action: 'Policy bound with Berkshire Hathaway',
    timeAgo: '1h ago',
    icon: '🏢',
  },
  {
    company: 'Metro Unlimited',
    action: 'Renewal reminder sent to client',
    timeAgo: '3h ago',
    icon: '📧',
  },
  {
    company: '3M & B LLC',
    action: 'Document uploaded',
    timeAgo: '5h ago',
    icon: '📄',
  },
];

const UPCOMING_RENEWALS = [
  {
    client: 'GreenBoss Services',
    policyNum: 'TR-2024-001',
    renewalDate: 'Jun 2, 2026 (14d)',
    premium: '$18,450',
    status: 'At Risk',
    statusColor: 'text-orange-600',
  },
  {
    client: 'Metro Unlimited',
    policyNum: 'IN-2024-045',
    renewalDate: 'Jun 8, 2026 (20d)',
    premium: '$12,980',
    status: 'At Risk',
    statusColor: 'text-orange-600',
  },
  {
    client: 'Alaska Trucking Co',
    policyNum: 'TR-2024-203',
    renewalDate: 'Jun 15, 2026 (27d)',
    premium: '$9,760',
    status: 'Active',
    statusColor: 'text-green-600',
  },
  {
    client: 'Sierra Summit Ventures',
    policyNum: 'CU-2024-089',
    renewalDate: 'Jun 22, 2026 (34d)',
    premium: '$7,250',
    status: 'Watch',
    statusColor: 'text-blue-600',
  },
];

const KPI_CARD = ({ icon: Icon, label, value, change, changeType, color }: any) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-shadow">
    <div className="flex items-start justify-between mb-3">
      <div className={`w-10 h-10 rounded-lg ${color} bg-opacity-10 flex items-center justify-center`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</span>
    </div>
    <div className="mb-2">
      <div className="text-3xl font-bold text-gray-900">{value}</div>
    </div>
    <div className="flex items-center gap-2">
      {changeType === 'up' ? (
        <ArrowUpRight className="w-4 h-4 text-green-600" />
      ) : (
        <ArrowDownRight className="w-4 h-4 text-red-600" />
      )}
      <span className={changeType === 'up' ? 'text-green-600' : 'text-red-600'} style={{ fontSize: '0.875rem' }}>
        {change > 0 ? '+' : ''}{change}
      </span>
      <span className="text-xs text-gray-600">this week</span>
    </div>
  </div>
);

export default function PremiumDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, fetch from /api/dashboard or specific actions
    // For now, use mock data
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="flex h-full gap-6">
      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPI_CARD
            icon={BarChart3}
            label="Total Items"
            value={KPI_DATA.totalItems}
            change={KPI_DATA.totalItemsChange}
            changeType="up"
            color="text-blue-600"
          />
          <KPI_CARD
            icon={Clock}
            label="Pending"
            value={KPI_DATA.pending}
            change={0}
            changeType="neutral"
            color="text-orange-600"
          />
          <KPI_CARD
            icon={AlertCircle}
            label="Overdue"
            value={KPI_DATA.overdue}
            change={-2}
            changeType="down"
            color="text-red-600"
          />
          <KPI_CARD
            icon={CheckCircle2}
            label="Converted"
            value={KPI_DATA.converted}
            change={5}
            changeType="up"
            color="text-green-600"
          />
          <KPI_CARD
            icon={DollarSign}
            label="Premium (MTD)"
            value={`$${(KPI_DATA.premiumMTD / 1000).toFixed(0)}K`}
            change={KPI_DATA.premiumChange}
            changeType="up"
            color="text-purple-600"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* KPI Overview Chart */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">KPI Overview</h3>
              <select className="text-xs px-3 py-1 border border-gray-200 rounded-lg bg-white text-gray-700 cursor-pointer">
                <option>This Week</option>
                <option>This Month</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={KPI_OVERVIEW_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#9ca3af" style={{ fontSize: '0.75rem' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '0.75rem' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pipeline Overview */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Pipeline Overview</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChartIcon>
                <Pie
                  data={PIPELINE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {PIPELINE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChartIcon>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {PIPELINE_DATA.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-gray-700">{item.name}</span>
                  </div>
                  <span className="font-semibold text-gray-900">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Conversion Trend */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Conversion Trend</h3>
              <select className="text-xs px-3 py-1 border border-gray-200 rounded-lg bg-white text-gray-700 cursor-pointer">
                <option>This Month</option>
                <option>Last Month</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={CONVERSION_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#9ca3af" style={{ fontSize: '0.75rem' }} />
                <YAxis stroke="#9ca3af" style={{ fontSize: '0.75rem' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#6366f1"
                  dot={{ fill: '#6366f1', r: 4 }}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pipeline Kanban Board */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Pipeline Status</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PIPELINE_ITEMS.map((column) => (
              <div key={column.stage} className="border border-gray-200 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-900 text-sm">{column.stage}</h4>
                  <span className="text-xs font-bold bg-white text-gray-900 px-2.5 py-1 rounded-full border border-gray-200">
                    {column.count}
                  </span>
                </div>
                <div className="space-y-2">
                  {column.items.map((item, idx) => (
                    <div key={idx} className="bg-white rounded-lg p-3 border border-gray-200 hover:border-gray-300 cursor-pointer transition-colors">
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500 mt-1">{item.daysOld}</p>
                    </div>
                  ))}
                  <button className="w-full py-2 text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg border border-dashed border-gray-300 transition-colors">
                    + Add item
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity & Renewals Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Recent Activity</h3>
              <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                View all
              </a>
            </div>
            <div className="space-y-3">
              {RECENT_ACTIVITY.map((activity, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="text-lg">{activity.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{activity.company}</p>
                    <p className="text-xs text-gray-600">{activity.action}</p>
                  </div>
                  <p className="text-xs text-gray-500 whitespace-nowrap">{activity.timeAgo}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Renewals */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Upcoming Renewals</h3>
              <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                View all
              </a>
            </div>
            <div className="space-y-3">
              {UPCOMING_RENEWALS.map((renewal, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-3 hover:border-gray-300 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-900">{renewal.client}</p>
                    <span className={`text-xs font-semibold ${renewal.statusColor}`}>{renewal.status}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500">Policy #</p>
                      <p className="font-mono text-gray-900">{renewal.policyNum}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Renewal Date</p>
                      <p className="text-gray-900">{renewal.renewalDate}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Premium</p>
                      <p className="font-semibold text-gray-900">{renewal.premium}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - DejavÜ AI Copilot */}
      <div className="hidden xl:block w-96 border-l border-gray-200 bg-white overflow-y-auto">
        <DejavuCopilot />
      </div>
    </div>
  );
}
