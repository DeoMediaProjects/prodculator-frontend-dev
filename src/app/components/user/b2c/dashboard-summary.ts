/** Dashboard summaries use only loaded report statuses and server allowance. */
type StatusReport = { status: 'Completed' | 'Failed' | 'Pending'; createdAt: string };

export function getDashboardReportStats(reports: StatusReport[], now = new Date()) {
  const completed = reports.filter((r) => r.status === 'Completed');
  return {
    completed: completed.length,
    completedThisMonth: completed.filter((r) => {
      const date = new Date(r.createdAt.includes(' ') ? r.createdAt.replace(' ', 'T') : r.createdAt);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length,
    pending: reports.filter((r) => r.status === 'Pending').length,
    failed: reports.filter((r) => r.status === 'Failed').length,
  };
}

type Allowance = {
  reports_used: number;
  reports_limit: number | null;
  reports_remaining: number | null;
  credits_remaining: number;
};

const validCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

export function getAllowanceSummary(usage: Allowance | null) {
  if (!usage || !validCount(usage.reports_used) || !validCount(usage.credits_remaining)) return null;
  if (usage.reports_limit === null) {
    return {
      unlimited: true as const, used: usage.reports_used, limit: null,
      totalRemaining: '∞' as const, planRemaining: null, progress: 0,
    };
  }
  if (!validCount(usage.reports_limit) || !validCount(usage.reports_remaining)) return null;
  return {
    unlimited: false as const, used: usage.reports_used, limit: usage.reports_limit,
    totalRemaining: usage.reports_remaining + usage.credits_remaining,
    planRemaining: usage.reports_remaining,
    progress: usage.reports_limit === 0 ? 100 : Math.min(100, usage.reports_used / usage.reports_limit * 100),
  };
}

export function allowancePeriodEndLabel(periodEnd: string | null | undefined): string {
  if (!periodEnd) return '';
  const date = new Date(periodEnd);
  if (Number.isNaN(date.getTime())) return '';
  // A period end is not proof of an active subscription or renewal.
  return `Period ends ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}
