import { NextResponse } from 'next/server';

interface Alert {
  id: string;
  type: 'overdue_renewal' | 'expiring_policy' | 'stale_submission' | 'no_contact' | 'at_risk' | 'task_due';
  title: string;
  description: string;
  count: number;
  severity: 'critical' | 'warning' | 'info';
  action?: string;
  actionHref?: string;
}

/**
 * GET /api/alerts
 * Returns current critical alerts from CRM
 * 
 * In production, this would:
 * 1. Query renewals table for items due within 7 days
 * 2. Query policies for expiration within 30 days
 * 3. Query submissions for items > 7 days old
 * 4. Query leads/clients for no activity in 48/60 hours
 * 5. Query tasks for overdue items
 */
export async function GET() {
  try {
    const alerts: Alert[] = [];

    // MOCK DATA - In production, replace with database queries
    
    // Overdue renewals alert
    alerts.push({
      id: 'alert-1',
      type: 'overdue_renewal',
      title: 'Overdue Renewals',
      description: '3 renewals are due within 7 days and require immediate attention',
      count: 3,
      severity: 'critical',
      action: 'Review renewals',
      actionHref: '/renewals',
    });

    // Expiring policies
    alerts.push({
      id: 'alert-2',
      type: 'expiring_policy',
      title: 'Policies Expiring Soon',
      description: '7 policies will expire within 30 days',
      count: 7,
      severity: 'warning',
      action: 'Check policies',
      actionHref: '/policies',
    });

    // Stale submissions
    alerts.push({
      id: 'alert-3',
      type: 'stale_submission',
      title: 'Pending Submissions',
      description: '24 submissions have been waiting more than 7 days',
      count: 24,
      severity: 'warning',
      action: 'Review submissions',
      actionHref: '/submissions',
    });

    // No recent contact
    alerts.push({
      id: 'alert-4',
      type: 'no_contact',
      title: 'Inactive Clients',
      description: '4 clients have not been contacted in 60 days',
      count: 4,
      severity: 'info',
      action: 'Contact clients',
      actionHref: '/clients',
    });

    // At-risk accounts
    alerts.push({
      id: 'alert-5',
      type: 'at_risk',
      title: 'At-Risk Accounts',
      description: 'Trucking risks awaiting underwriting review',
      count: 4,
      severity: 'critical',
      action: 'Follow up with UW',
      actionHref: '/submissions',
    });

    // Tasks due today
    alerts.push({
      id: 'alert-6',
      type: 'task_due',
      title: 'Tasks Due Today',
      description: 'You have 5 tasks scheduled for today',
      count: 5,
      severity: 'info',
      action: 'View tasks',
      actionHref: '/tasks',
    });

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      alerts: alerts.sort((a, b) => {
        // Sort by severity (critical first)
        const severityOrder = { critical: 0, warning: 1, info: 2 };
        return severityOrder[a.severity] - severityOrder[b.severity];
      }),
      summary: {
        critical: alerts.filter((a) => a.severity === 'critical').length,
        warning: alerts.filter((a) => a.severity === 'warning').length,
        info: alerts.filter((a) => a.severity === 'info').length,
      },
    });
  } catch (error) {
    console.error('Alerts API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch alerts',
        alerts: [],
      },
      { status: 500 }
    );
  }
}
