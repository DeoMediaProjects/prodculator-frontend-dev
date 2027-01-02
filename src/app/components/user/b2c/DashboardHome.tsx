import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, IconButton, CircularProgress, LinearProgress, Tooltip,
} from '@mui/material';
import {
  VisibilityOutlined, FileDownloadOutlined, DeleteOutline, DescriptionOutlined,
} from '@mui/icons-material';
import { useThemeMode, tokens } from '@/app/theme/AppTheme';
import { useAuth } from '@/app/contexts/AuthContext';
import { apiClient } from '@/services/api';
import { downloadReportPDF, pdfErrorMessage } from '@/services/report-pdf.service';
import { useSnackbar } from 'notistack';
import { DataTable } from './DataTable';
import { ConfirmDialog } from '@/app/components/common/ConfirmDialog';
import { getDashboardReportStats, getAllowanceSummary, allowancePeriodEndLabel } from './dashboard-summary';

const REPORT_DELETE_REASONS = ['No longer needed', 'Created by mistake', 'Duplicate report', 'Incorrect or outdated data', 'Other'];

interface ReportRow {
  id: string;
  title: string;
  createdAt: string;
  reportType: string;
  topTerritory: string;
  status: 'Completed' | 'Failed' | 'Pending';
  pdfUrl?: string | null;
}

type AnalysisPayload = {
  error?: string;
  topRecommendation?: string;
  executiveSummary?: { recommendedTerritories?: string[] };
  locationRankings?: Array<{ name?: string; country?: string }>;
};
type ReportApiResponse = {
  id: string; title?: string; script_title?: string; createdAt?: string; created_at?: string;
  reportType?: string; report_type?: string; analysis?: AnalysisPayload | null;
  report_data?: AnalysisPayload | null; pdfUrl?: string | null; pdf_url?: string | null;
};

/** Plan allowance as reported by /api/subscriptions/usage, which is the same
 *  value that actually gates generation.
 *
 *  This was previously a hardcoded table here, and every paid tier disagreed
 *  with the server: professional 10 vs 1, producer 30 vs 3, studio unlimited vs
 *  10. A Professional user was shown "7 remaining" and then refused at "1/1" on
 *  clicking Generate. Limits belong to whoever enforces them, so read them
 *  rather than restate them. */
interface PlanUsage {
  plan: string;
  reports_used: number;
  reports_limit: number | null;
  reports_remaining: number | null;
  credits_remaining: number;
  period_start: string | null;
  period_end: string | null;
}

function fmtDate(value: string): string {
  if (!value) return 'N/A';
  const d = new Date(value.includes(' ') ? value.replace(' ', 'T') : value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' });
}

export function DashboardHome() {
  const navigate = useNavigate();
  const { mode } = useThemeMode();
  const t = tokens(mode);
  const { user } = useAuth();

  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { enqueueSnackbar } = useSnackbar();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<ReportRow | null>(null);
  const [usage, setUsage] = useState<PlanUsage | null>(null);
  const [usageLoading, setUsageLoading] = useState(true);
  const [reportsError, setReportsError] = useState(false);
  const [usageError, setUsageError] = useState(false);
  const [reportsUpdatedAt, setReportsUpdatedAt] = useState<Date | null>(null);
  const [usageUpdatedAt, setUsageUpdatedAt] = useState<Date | null>(null);
  const reportRequest = useRef(false);
  const usageRequest = useRef(false);

  const loadReports = useCallback(async (opts?: { silent?: boolean }) => {
    if (reportRequest.current) return;
    reportRequest.current = true;
    if (!opts?.silent) setLoading(true);
    try {
      const data = await apiClient.get<ReportApiResponse[]>('/api/reports', { auth: true });
      const mapped: ReportRow[] = data.map((r) => {
        const analysis = r.analysis || r.report_data;
        const status: ReportRow['status'] = analysis?.error ? 'Failed' : analysis ? 'Completed' : 'Pending';
        return {
          id: r.id,
          title: r.title || r.script_title || 'Untitled',
          createdAt: r.createdAt || r.created_at || '',
          reportType: (r.reportType || r.report_type || 'unknown').replace(/^\w/, (c) => c.toUpperCase()),
          topTerritory:
            analysis?.locationRankings?.[0]?.name ||
            analysis?.locationRankings?.[0]?.country ||
            analysis?.executiveSummary?.recommendedTerritories?.[0] ||
            analysis?.topRecommendation || 'N/A',
          status,
          pdfUrl: r.pdfUrl || r.pdf_url || null,
        };
      });
      setReports(mapped);
      setReportsUpdatedAt(new Date());
      setReportsError(false);
    } catch {
      // Keep the last successful list, but never present it as current.
      setReportsError(true);
    } finally {
      reportRequest.current = false;
      setLoading(false);
    }
  }, []);

  const loadUsage = useCallback(async () => {
    if (usageRequest.current) return;
    usageRequest.current = true;
    setUsageLoading(true);
    try {
      setUsage(await apiClient.get<PlanUsage>('/api/subscriptions/usage', { auth: true }));
      setUsageUpdatedAt(new Date());
      setUsageError(false);
    } catch {
      setUsageError(true);
    } finally {
      usageRequest.current = false;
      setUsageLoading(false);
    }
  }, []);

  useEffect(() => { void loadReports(); void loadUsage(); }, [loadReports, loadUsage]);

  // A report generated in the background is created immediately as a Pending
  // row, then flips to Completed when the worker finishes. Poll quietly while
  // anything is still processing so the table updates on its own — no manual
  // refresh needed (the previous behaviour only showed it after refresh).
  useEffect(() => {
    if (!reports.some((r) => r.status === 'Pending')) return;
    const id = window.setInterval(() => {
      void loadReports({ silent: true });
      // Allowance changes as reports complete, so refresh it alongside.
      void loadUsage();
    }, 7000);
    return () => window.clearInterval(id);
  }, [reports, loadReports, loadUsage]);

  // Also refresh when the user returns to the tab — a report may have finished
  // while they were on the checkout page, their email, etc.
  useEffect(() => {
    const onFocus = () => {
      if (document.visibilityState === 'hidden') return;
      void loadReports({ silent: true });
      void loadUsage();
    };
    document.addEventListener('visibilitychange', onFocus);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onFocus);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadReports, loadUsage]);

  const stats = useMemo(() => getDashboardReportStats(reports), [reports]);
  const reportsKnown = reportsUpdatedAt !== null;
  const allowance = getAllowanceSummary(usageError ? null : usage);
  const usageKnown = allowance !== null;
  const plan = usageKnown && usage ? usage.plan : user?.plan || 'free';
  // The usage endpoint gives a period end, not an auto-renewal decision.
  const renewalLabel = usageKnown ? allowancePeriodEndLabel(usage?.period_end) : '';
  const payCredits = usageKnown ? (usage?.credits_remaining ?? 0) : 0;

  // The dashboard's "Recent Reports" widget only ever shows the last 5 —
  // the full list (and its stats above) still reflects every report.
  const recentReports = useMemo(
    () => [...reports]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
    [reports],
  );

  const confirmDelete = async (reason?: string) => {
    const target = pendingDelete;
    if (!target) return;
    setDeletingId(target.id);
    const prev = reports;
    setReports((rs) => rs.filter((r) => r.id !== target.id));
    try {
      await apiClient.delete(`/api/reports/${target.id}`, { auth: true, data: reason ? { reason } : undefined });
    } catch {
      setReports(prev);
      window.alert('Could not delete the report. Please try again.');
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
    }
  };

  const handleDownload = async (r: ReportRow) => {
    if (!r.pdfUrl) return;
    setDownloadingId(r.id);
    try {
      await downloadReportPDF(r.id, r.title);
    } catch (error) {
      enqueueSnackbar(pdfErrorMessage(error, 'download'), { variant: 'error' });
    } finally {
      setDownloadingId(null);
    }
  };

  const statusColor = (s: ReportRow['status']) => (s === 'Completed' ? t.success : s === 'Pending' ? t.warning : t.error);
  // Mockup shows two-digit, zero-padded counters (03, 04, 12).
  const pad = (n: number | string) => (typeof n === 'number' && Number.isFinite(n) ? String(n).padStart(2, '0') : String(n));

  const card = { bgcolor: t.cardBg, border: `1px solid ${t.border}`, borderRadius: '16px' };

  return (
    <Box>
      {/* Stat cards */}
      <Box data-tour="stats" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 2, mb: 3 }}>
        {[
          { label: 'COMPLETED REPORTS', value: reportsKnown ? pad(stats.completed) : '—', sub: reportsKnown ? `${stats.completedThisMonth} created this month${reportsError ? ' · last known' : ''}` : loading ? 'Loading reports' : 'Reports unavailable', gold: false },
          { label: 'REPORTS REMAINING', value: allowance ? pad(allowance.totalRemaining) : '—', sub: !usageKnown ? usageLoading ? 'Checking your plan' : 'Allowance unavailable' : payCredits > 0 ? 'Includes pay-per-report credits' : 'Reports left this period', gold: true },
          { label: 'REPORTS IN PROGRESS', value: reportsKnown ? pad(stats.pending) : '—', sub: reportsKnown ? `${stats.failed} failed${reportsError ? ' · last known' : ''}` : loading ? 'Loading reports' : 'Reports unavailable', gold: false },
        ].map((s) => (
          <Box key={s.label} sx={{ ...card, p: 2.75 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.14em', color: t.textSecondary, mb: 1 }}>{s.label}</Typography>
            <Typography sx={{ fontSize: 38, fontWeight: 800, lineHeight: 1, color: s.gold ? t.gold : t.textPrimary }}>{s.value}</Typography>
            <Typography sx={{ fontSize: 12.5, color: t.textSecondary, mt: 1 }}>{s.sub}</Typography>
          </Box>
        ))}
      </Box>

      {(reportsError || usageError || (!usageKnown && !usageLoading)) && (
        <Box role="alert" sx={{ ...card, p: 2, mb: 3 }}>
          <Typography sx={{ color: t.textPrimary, fontWeight: 700 }}>Dashboard data could not be refreshed</Typography>
          {reportsError && <Typography sx={{ color: t.textSecondary, fontSize: 13 }}>
            {reportsUpdatedAt ? `Reports are last known as of ${reportsUpdatedAt.toLocaleString()}.` : 'Reports could not be loaded.'}
          </Typography>}
          {(usageError || !usageKnown) && <Typography sx={{ color: t.textSecondary, fontSize: 13 }}>
            {usageUpdatedAt ? `Current allowance unavailable; last response at ${usageUpdatedAt.toLocaleString()}.` : 'Current allowance could not be loaded.'}
          </Typography>}
          <Button size="small" onClick={() => { void loadReports(); void loadUsage(); }} sx={{ mt: 1 }}>Retry dashboard</Button>
        </Box>
      )}

      {/* Plan usage */}
      <Box data-tour="plan-usage" sx={{ ...card, p: 2.75, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography sx={{ fontWeight: 700, color: t.textPrimary }}>
            Plan Usage <span style={{ color: t.gold, fontSize: 12, letterSpacing: '0.12em', marginLeft: 6 }}>{plan.toUpperCase()}</span>
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: t.textSecondary }}>{renewalLabel}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography sx={{ fontSize: 13, color: t.textSecondary }}>
            {!allowance
              ? usageLoading ? 'Checking your plan allowance' : 'Plan allowance unavailable'
              : allowance.unlimited
                ? `${allowance.used} reports used this period · unlimited`
                : `${allowance.used} / ${allowance.limit} reports used this period`}
          </Typography>
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: t.gold }}>
            {!allowance ? '—' : allowance.unlimited ? 'Unlimited' : `${allowance.planRemaining} remaining`}
          </Typography>
        </Box>
        {allowance && !allowance.unlimited && (
          <LinearProgress
            variant="determinate"
            value={allowance.progress}
            sx={{ height: 6, borderRadius: 3, bgcolor: t.goldDim, '& .MuiLinearProgress-bar': { bgcolor: t.gold } }}
          />
        )}
      </Box>

      {/* Recent reports */}
      <Box data-tour="reports" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: 18, color: t.textPrimary }}>Recent Reports</Typography>
        {reports.length > 0 && (
          <Button variant="text" onClick={() => navigate('/dashboard/reports')} sx={{ color: t.gold, fontWeight: 700 }}>View all</Button>
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress sx={{ color: t.gold }} /></Box>
      ) : reportsError && reports.length === 0 ? (
        <Box sx={{ ...card, p: 4, textAlign: 'center' }}>
          <Typography sx={{ color: t.textPrimary }}>Reports are temporarily unavailable.</Typography>
          <Button size="small" onClick={() => void loadReports()} sx={{ mt: 1 }}>Retry reports</Button>
        </Box>
      ) : reports.length === 0 ? (
        <Box sx={{ ...card, p: { xs: 4, md: 8 }, textAlign: 'center' }}>
          <Box sx={{ width: 56, height: 56, borderRadius: '14px', bgcolor: t.goldDim, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
            <DescriptionOutlined sx={{ color: t.gold, fontSize: 28 }} />
          </Box>
          <Typography sx={{ fontSize: 22, fontWeight: 800, color: t.textPrimary, mb: 1 }}>No reports yet</Typography>
          <Typography sx={{ color: t.textSecondary, maxWidth: 440, mx: 'auto', mb: 3 }}>
            Upload a script to generate your first investor-ready production intelligence report: location strategy, tax incentives, festivals and more.
          </Typography>
          <Button variant="contained" startIcon={<FileDownloadOutlined />} onClick={() => navigate('/analysis/new')}>Upload First Script</Button>
        </Box>
      ) : (
        <DataTable
          rows={recentReports}
          getRowId={(r) => r.id}
          onRowClick={(r) => navigate(`/report/${r.id}`)}
          maxHeight={400}
          columns={[
            { key: 'title', header: 'PROJECT', width: '2fr', render: (r) => <Typography sx={{ fontWeight: 700, color: t.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</Typography> },
            { key: 'reportType', header: 'TYPE', width: '1fr', render: (r) => <Typography sx={{ color: t.textSecondary, fontSize: 14 }}>{r.reportType}</Typography> },
            { key: 'createdAt', header: 'DATE', width: '1.2fr', sortValue: (r) => new Date(r.createdAt).getTime() || 0, render: (r) => <Typography sx={{ color: t.textSecondary, fontSize: 14, whiteSpace: 'nowrap' }}>{fmtDate(r.createdAt)}</Typography> },
            { key: 'topTerritory', header: 'TOP TERRITORY', width: '1.4fr', render: (r) => <Typography sx={{ color: t.textPrimary, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.topTerritory}</Typography> },
            { key: 'status', header: 'STATUS', width: '1.1fr', render: (r) => (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: statusColor(r.status) }} />
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: statusColor(r.status) }}>{r.status}</Typography>
              </Box>
            ) },
          ]}
          rowActions={(r) => (
            <>
              <Tooltip title="View"><IconButton size="small" onClick={() => navigate(`/report/${r.id}`)} sx={{ color: t.gold }}><VisibilityOutlined fontSize="small" /></IconButton></Tooltip>
              <Tooltip title={r.pdfUrl ? 'Download PDF' : 'PDF not ready'}>
                <span><IconButton size="small" disabled={!r.pdfUrl || downloadingId === r.id} onClick={() => handleDownload(r)} sx={{ color: r.pdfUrl ? t.gold : t.textFaint }}>
                  {downloadingId === r.id ? <CircularProgress size={16} sx={{ color: t.gold }} /> : <FileDownloadOutlined fontSize="small" />}
                </IconButton></span>
              </Tooltip>
              <Tooltip title="Delete"><span><IconButton size="small" disabled={deletingId === r.id} onClick={() => setPendingDelete(r)} sx={{ color: t.textSecondary, '&:hover': { color: t.error } }}>
                {deletingId === r.id ? <CircularProgress size={16} /> : <DeleteOutline fontSize="small" />}
              </IconButton></span></Tooltip>
            </>
          )}
        />
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete report"
        message={<>Delete <strong>“{pendingDelete?.title}”</strong>? We keep it for 30 days in case you change your mind, after which it is permanently deleted.</>}
        confirmLabel="Delete report"
        destructive
        loading={!!deletingId}
        reasons={REPORT_DELETE_REASONS}
        reasonLabel="Reason for deletion"
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </Box>
  );
}
