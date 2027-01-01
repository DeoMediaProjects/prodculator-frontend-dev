/**
 * Report PDF Generation Service
 * Generates investor-ready PDF reports from script analysis data
 */

import { apiClient, ApiError } from '@/services/api';

/**
 * Turn a failed PDF request into something the user can act on.
 *
 * Callers used to swallow these failures (a bare console.error, or an empty
 * catch), so a failure looked like the button doing nothing. Users responded the
 * only way they could, by clicking again, which is how one missing PDF produced
 * a screenful of identical errors. A missing PDF can be recovered from saved report data on the server; a 404
 * now means recovery cannot use the existing report.
 */
export function pdfErrorMessage(error: unknown, action: 'download' | 'open'): string {
  const status = error instanceof ApiError ? error.status : undefined;
  if (status === 404) {
    return 'The saved report PDF is unavailable. No new analysis was generated. Please try again or contact support.';
  }
  if (status === 403) {
    return 'You do not have access to this report PDF.';
  }
  if (status === 503) {
    return 'PDF generation is temporarily unavailable. Please try again shortly.';
  }
  return `Could not ${action} the PDF. Please try again.`;
}

/**
 * Download a backend-generated PDF report as a file.
 */
export async function downloadReportPDF(reportId: string, filename?: string): Promise<void> {
  const blob = await apiClient.get<Blob>(`/api/reports/${reportId}/pdf`, {
    auth: true,
    responseType: 'blob',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename ? `${filename}.pdf` : `report-${reportId}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoked on a delay, not on the next line. click() only *starts* the download;
  // revoking the object URL synchronously can pull the data out from under a
  // download that has not finished reading it, which truncates or cancels it in
  // some browsers. The view path already defers for this reason.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Open a backend-generated PDF report in a new browser tab.
 */
export async function viewReportPDF(reportId: string): Promise<void> {
  // Open the tab SYNCHRONOUSLY inside the click gesture — if we wait for the
  // fetch first, the browser's popup blocker kills window.open. We then point
  // the already-open tab at the blob once it arrives.
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  try {
    const blob = await apiClient.get<Blob>(`/api/reports/${reportId}/pdf`, {
      auth: true,
      responseType: 'blob',
    });
    const url = URL.createObjectURL(blob);
    if (tab) {
      tab.location.href = url;
    } else {
      // Popup was blocked despite the gesture — fall back to a same-tab open.
      window.open(url, '_blank', 'noopener,noreferrer');
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err) {
    if (tab) tab.close();
    throw err;
  }
}
