import { describe, expect, it } from 'vitest';
import { getDashboardReportStats, getAllowanceSummary, allowancePeriodEndLabel } from '../dashboard-summary';

describe('dashboard summaries', () => {
  const now = new Date(2027, 0, 15);
  it('counts completed reports and distinguishes pending, failed and previous months', () => {
    const result = getDashboardReportStats([
      { status: 'Completed', createdAt: '2026-12-10T12:00:00' },
      { status: 'Pending', createdAt: '2027-01-05T12:00:00' },
      { status: 'Failed', createdAt: '2027-01-05T12:00:00' },
    ], now);
    expect(result).toEqual({ completed: 1, completedThisMonth: 0, pending: 1, failed: 1 });
  });
  it('counts completed this month and handles a truly empty list', () => {
    expect(getDashboardReportStats([], now)).toEqual({ completed: 0, completedThisMonth: 0, pending: 0, failed: 0 });
    expect(getDashboardReportStats([{ status: 'Completed', createdAt: '2027-01-12T12:00:00' }], now).completedThisMonth).toBe(1);
  });
  it('never invents unlimited allowance from missing or incomplete data', () => {
    expect(getAllowanceSummary(null)).toBeNull();
    expect(getAllowanceSummary({ reports_used: 1, reports_limit: 3, reports_remaining: null, credits_remaining: 0 })).toBeNull();
    expect(getAllowanceSummary({ reports_used: 2, reports_limit: null, reports_remaining: null, credits_remaining: 0 })?.unlimited).toBe(true);
  });
  it('adds pay-per-report credits to the actual remaining allowance', () => {
    expect(getAllowanceSummary({ reports_used: 1, reports_limit: 3, reports_remaining: 2, credits_remaining: 4 })?.totalRemaining).toBe(6);
    expect(getAllowanceSummary({ reports_used: 0, reports_limit: 0, reports_remaining: 0, credits_remaining: 0 })?.progress).toBe(100);
  });
  it('labels period end without promising renewal', () => {
    expect(allowancePeriodEndLabel('2027-01-31T12:00:00')).toMatch(/^Period ends /);
    expect(allowancePeriodEndLabel('not a date')).toBe('');
  });
});
