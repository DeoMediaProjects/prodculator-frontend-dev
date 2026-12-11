import { useEffect, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Button, TextField, MenuItem, Avatar, Checkbox, IconButton, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, InputAdornment,
} from '@mui/material';
import {
  ReceiptLongOutlined, FileDownloadOutlined, LogoutOutlined, DeleteOutline, CreditCardOutlined,
  PersonOutlineOutlined, ShieldOutlined, WorkspacePremiumOutlined, MailOutlineOutlined,
  ArrowForward, Visibility, VisibilityOff,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { useThemeMode, tokens } from '@/app/theme/AppTheme';
import { useAuth } from '@/app/contexts/AuthContext';
import { apiClient } from '@/services/api';
import { getCustomerPortalUrl } from '@/services/stripe.service';
import { useCurrentSubscription } from '@/app/hooks/useCurrentSubscription';
import { DataTable } from './DataTable';
import { ConfirmDialog } from '@/app/components/common/ConfirmDialog';
import { authService } from '@/services/auth.service';
import { PROFILE_KEY, PROFILE_UPDATED_EVENT, AVATAR_KEY } from './Sidebar';
import { functionalStorage } from '@/app/cookies/consent';

const ACCOUNT_DELETE_REASONS = [
  'No longer need the service',
  'Too expensive',
  'Missing features I need',
  'Switching to another tool',
  'Privacy concerns',
  'Other',
];

interface InvoiceItem {
  id: string; number: string | null; status: string; amount_paid: number; amount_due: number;
  currency: string; created: number | null; invoice_pdf: string | null; hosted_invoice_url: string | null;
  description?: string | null;
}

const COUNTRIES = ['United Kingdom', 'United States', 'Canada', 'Australia', 'Ireland', 'France', 'Germany', 'Spain', 'Italy', 'Other'];
const NOTIF_KEY = 'prodculator-email-notifs';

function money(amountMinor: number, currency: string) {
  const sym = currency?.toUpperCase() === 'USD' ? '$' : currency?.toUpperCase() === 'EUR' ? '€' : '£';
  return `${sym}${(amountMinor / 100).toFixed(2)}`;
}
/** Plan name as Stripe described the invoice. Returns null when the
 *  description names no known plan, so the column can say so honestly
 *  rather than assuming the subscriber's current plan. */
const PLAN_NAMES = ['Studio', 'Producer', 'Professional', 'Single Report', 'Explorer'];
function planOf(inv: InvoiceItem): string | null {
  const text = inv.description || '';
  return PLAN_NAMES.find((name) => text.toLowerCase().includes(name.toLowerCase())) ?? null;
}
function fmtDate(unixSec: number | null) {
  if (!unixSec) return '—';
  return new Date(unixSec * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function AccountPage() {
  const navigate = useNavigate();
  const { mode } = useThemeMode();
  const t = tokens(mode);
  const { user, userLogout } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const { data: subData } = useCurrentSubscription(!!user, true);
  // subscription record shape varies; read optional fields defensively.
  const subscription = (subData?.subscription ?? null) as null | Record<string, any>;

  const email = user?.email || '';
  // The real name is captured at signup and should always be present; the
  // email-local-part guess is a last-resort fallback for older accounts
  // created before name capture, not the expected path.
  const emailFallbackName = email ? email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '';
  const derivedName = user?.name?.trim() || emailFallbackName;
  const initials = (derivedName || 'U').split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('');
  const plan = (user?.plan || 'free').toUpperCase();

  const [fullName, setFullName] = useState(derivedName);
  const [country, setCountry] = useState('United Kingdom');
  const [countryOther, setCountryOther] = useState('');
  const effectiveCountry = country === 'Other' ? countryOther.trim() : country;
  const [avatar, setAvatar] = useState('');
  const [saving, setSaving] = useState(false);

  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);

  const [notifs, setNotifs] = useState<{ reportReady: boolean; deadlines: boolean; product: boolean }>(() => {
    try { const s = functionalStorage.get(NOTIF_KEY); if (s) return JSON.parse(s); } catch { /* malformed */ }
    return { reportReady: true, deadlines: true, product: false };
  });
  useEffect(() => { functionalStorage.set(NOTIF_KEY, JSON.stringify(notifs)); }, [notifs]);

  useEffect(() => { if (derivedName && !fullName) setFullName(derivedName); }, [derivedName]); // eslint-disable-line

  // Restore any locally-saved profile (name/country/avatar) on mount.
  useEffect(() => {
    try {
      const s = functionalStorage.get(PROFILE_KEY);
      if (s) {
        const p = JSON.parse(s);
        if (p.fullName) setFullName(p.fullName);
        if (p.country) {
          // A saved country outside the preset list means the user typed their own.
          if (COUNTRIES.includes(p.country)) { setCountry(p.country); }
          else { setCountry('Other'); setCountryOther(p.country); }
        }
      }
      const a = functionalStorage.get(AVATAR_KEY);
      if (a) setAvatar(a);
    } catch { /* */ }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiClient.get<{ invoices: InvoiceItem[] }>('/api/subscriptions/invoices', { auth: true })
      .then((d) => { if (!cancelled) setInvoices(d.invoices || []); })
      .catch(() => { if (!cancelled) setInvoices([]); })
      .finally(() => { if (!cancelled) setInvoicesLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const billing = subData?.billing;
  const planPriceInvoice = plan !== 'FREE' && billing && billing.state !== 'cancelled'
    ? invoices.find((invoice) => invoice.status === 'paid')
    : undefined;
  const billingDate = billing?.date ? fmtDate(new Date(billing.date).getTime() / 1000) : null;
  const billingLabels = {
    cancelled: 'Cancelled',
    ending: billingDate ? `Ends on ${billingDate}` : 'Cancellation scheduled',
    overdue: 'Overdue',
    renewing: billingDate ? `Renews ${billingDate}` : null,
  };
  const billingLabel = billing ? billingLabels[billing.state] : null;
  const cardBrand = subscription?.card_brand || subscription?.brand;
  const cardLast4 = subscription?.card_last4 || subscription?.last4;

  const handleSave = () => {
    setSaving(true);
    // No profile-update endpoint exists yet; persist locally and confirm.
    functionalStorage.set(PROFILE_KEY, JSON.stringify({ fullName, country: effectiveCountry }));
    window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
    setTimeout(() => { setSaving(false); enqueueSnackbar('Profile changes saved.', { variant: 'success' }); }, 350);
  };
  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { enqueueSnackbar('Please choose an image file.', { variant: 'error' }); return; }
    if (file.size > 2 * 1024 * 1024) { enqueueSnackbar('Image must be under 2MB.', { variant: 'error' }); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setAvatar(url);
      functionalStorage.set(AVATAR_KEY, url);
      window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
      enqueueSnackbar('Profile photo updated.', { variant: 'success' });
    };
    reader.readAsDataURL(file);
  };
  const handleManageBilling = async () => {
    const customerId = subscription?.stripe_customer_id;
    if (!customerId) { enqueueSnackbar('No billing account on file yet.', { variant: 'info' }); return; }
    try {
      const { url } = await getCustomerPortalUrl(customerId);
      if (url) window.location.href = url; else enqueueSnackbar('Unable to open billing portal.', { variant: 'error' });
    } catch { enqueueSnackbar('Unable to open billing portal.', { variant: 'error' }); }
  };
  const [deleteOpen, setDeleteOpen] = useState(false);
  // Changing the password used to navigate to /reset-password, the page that
  // consumes a token from a reset email. Arriving there without one, a signed-in
  // user filled in the whole form and was told the link had expired. The change is
  // done here instead, against the endpoint built for it.
  const [pwOpen, setPwOpen] = useState(false);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNext, setPwNext] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwShow, setPwShow] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState('');

  const pwTooShort = pwNext.length > 0 && pwNext.length < 8;
  const pwMismatch = pwConfirm.length > 0 && pwNext !== pwConfirm;
  const pwUnchanged = pwNext.length > 0 && pwNext === pwCurrent;
  const pwValid =
    pwCurrent.length > 0 && pwNext.length >= 8 && pwNext === pwConfirm && !pwUnchanged;

  const closePasswordDialog = () => {
    setPwOpen(false);
    // Cleared on close so a password never lingers in component state behind a
    // dialog the user believes they have dismissed.
    setPwCurrent(''); setPwNext(''); setPwConfirm('');
    setPwShow(false); setPwError('');
  };

  const submitPasswordChange = async () => {
    if (!pwValid || pwSaving) return;
    setPwSaving(true);
    setPwError('');
    const { error } = await authService.updatePassword(pwCurrent, pwNext);
    setPwSaving(false);
    if (error) {
      // Shown in the dialog rather than as a toast: the user has to correct a field
      // that is still on screen.
      setPwError(error);
      return;
    }
    closePasswordDialog();
    enqueueSnackbar('Password updated', { variant: 'success' });
  };
  const [deleting, setDeleting] = useState(false);
  const confirmDeleteAccount = (reason?: string) => {
    setDeleting(true);
    apiClient.delete('/api/users/me', { auth: true, data: reason ? { reason } : undefined })
      .then(() => { enqueueSnackbar('Account deletion requested.', { variant: 'success' }); userLogout(); navigate('/'); })
      .catch(() => enqueueSnackbar('Could not process the request automatically. Please contact support.', { variant: 'error' }))
      .finally(() => { setDeleting(false); setDeleteOpen(false); });
  };

  const cardSx = { bgcolor: t.cardBg, border: `1px solid ${t.border}`, borderRadius: '16px', p: 3 };
  // Every section is titled the same way: gold icon, then the name. Previously
  // only two of the five carried an icon, so the page read as unfinished.
  const heading = (Icon: typeof PersonOutlineOutlined, text: string) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Icon sx={{ color: t.gold, fontSize: 20 }} />
      <Typography sx={sectionTitle}>{text}</Typography>
    </Box>
  );
  const label = { fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: t.textSecondary, mb: 0.75 };
  const sectionTitle = { fontSize: 17, fontWeight: 800, color: t.textPrimary };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Profile */}
      <Box sx={cardSx}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          {heading(PersonOutlineOutlined, 'Profile')}
          <Button variant="contained" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
        </Box>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          <Box sx={{ textAlign: 'center' }}>
            <Avatar src={avatar || undefined} sx={{ width: 84, height: 84, bgcolor: t.gold, color: mode === 'dark' ? '#000' : '#fff', fontSize: 26, fontWeight: 800 }}>{!avatar && initials}</Avatar>
            <Typography component="label" sx={{ display: 'inline-block', fontSize: 12, color: t.gold, mt: 1, cursor: 'pointer', fontWeight: 600 }}>
              Change photo
              <input hidden type="file" accept="image/*" onChange={handlePhoto} />
            </Typography>
          </Box>
          <Box sx={{ flex: 1, minWidth: 260, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <Box>
              <Typography sx={label}>FULL NAME</Typography>
              <TextField fullWidth size="small" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </Box>
            <Box>
              <Typography sx={label}>EMAIL ADDRESS</Typography>
              <TextField fullWidth size="small" value={email} disabled />
            </Box>
            <Box>
              <Typography sx={label}>COUNTRY / REGION</Typography>
              <TextField fullWidth size="small" select value={country} onChange={(e) => setCountry(e.target.value)}>
                {COUNTRIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              {country === 'Other' && (
                <TextField fullWidth size="small" placeholder="Type your country / region" value={countryOther} onChange={(e) => setCountryOther(e.target.value)} sx={{ mt: 1 }} />
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Password + Subscription — both cards carry a comparable set of
          account actions so their heights read as intentional, not mismatched. */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
        <Box sx={cardSx}>
          <Box sx={{ mb: 2.5 }}>{heading(ShieldOutlined, 'Password & Security')}</Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography sx={{ color: t.textPrimary, fontWeight: 600 }}>Password</Typography>
              <Button variant="outlined" onClick={() => setPwOpen(true)}>Change</Button>
            </Box>
            <Button fullWidth variant="outlined" startIcon={<LogoutOutlined />} onClick={() => { userLogout(); navigate('/'); }} sx={{ justifyContent: 'flex-start' }}>Sign out</Button>
            <Button fullWidth variant="outlined" startIcon={<DeleteOutline />} onClick={() => setDeleteOpen(true)} sx={{ justifyContent: 'flex-start', color: t.error, borderColor: t.error, '&:hover': { borderColor: t.error, bgcolor: 'rgba(229,104,109,0.08)' } }}>Request account deletion</Button>
          </Box>
        </Box>

        <Box sx={cardSx}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            {heading(WorkspacePremiumOutlined, 'Subscription')}
            {billingLabel && (
              <Box sx={{ border: `1px solid ${t.border}`, color: t.textSecondary, borderRadius: '8px', px: 1.2, py: 0.4, fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap' }}>
                {billingLabel}
              </Box>
            )}
          </Box>
          {planPriceInvoice ? (
            <Typography sx={{ fontSize: 30, fontWeight: 800, color: t.textPrimary }}>
              {money(planPriceInvoice.amount_paid, planPriceInvoice.currency)}<span style={{ fontSize: 14, color: t.textSecondary, fontWeight: 500 }}> / month</span>
            </Typography>
          ) : (
            <Typography sx={{ fontSize: 20, fontWeight: 800, color: t.textPrimary }}>{plan} plan</Typography>
          )}
          <Typography sx={{ color: t.textSecondary, fontSize: 13, mb: 2 }}>
            {planPriceInvoice ? `${plan} plan · ` : ''}{plan === 'STUDIO' ? 'Unlimited reports' : 'Report allowance per period'}
          </Typography>
          {(cardBrand || cardLast4) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, border: `1px solid ${t.border}`, borderRadius: '10px', p: 1.5, mb: 2 }}>
              <CreditCardOutlined sx={{ color: t.gold }} />
              <Typography sx={{ color: t.textPrimary, fontSize: 14 }}>{cardBrand || 'Card'} ending {cardLast4 || '••••'}</Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button variant="outlined" fullWidth startIcon={<CreditCardOutlined />} onClick={() => navigate('/pricing')}>Change plan</Button>
            <Button variant="outlined" fullWidth startIcon={<ReceiptLongOutlined />} onClick={handleManageBilling}>Manage billing</Button>
          </Box>
        </Box>
      </Box>

      {/* Invoice history */}
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
          {heading(ReceiptLongOutlined, 'Invoice History')}
          {/* Stripe's customer portal is the canonical invoice archive, so "view
              all" opens that rather than duplicating it in the app. */}
          <Button
            variant="outlined"
            endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
            onClick={handleManageBilling}
            sx={{ whiteSpace: 'nowrap' }}
          >
            View all invoices
          </Button>
        </Box>
        {invoicesLoading ? (
          <Box sx={{ ...cardSx, display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={24} sx={{ color: t.gold }} /></Box>
        ) : (
          <DataTable
            rows={invoices}
            getRowId={(inv) => inv.id}
            minWidth={560}
            maxHeight={360}
            showHeaderWhenEmpty
            emptyMessage={(
              <>
                <Typography sx={{ color: t.textPrimary, fontWeight: 600 }}>No invoices yet.</Typography>
                <Typography sx={{ color: t.textSecondary, fontSize: 13, mt: 0.5 }}>Your invoices will appear here.</Typography>
              </>
            )}
            emptyIcon={<ReceiptLongOutlined sx={{ fontSize: 28, color: t.textFaint }} />}
            columns={[
              { key: 'number', header: 'INVOICE #', width: '1.4fr', sortValue: (inv) => inv.number || inv.id, render: (inv) => <Typography sx={{ color: t.textSecondary, fontSize: 13.5 }}>{inv.number || inv.id.slice(0, 12)}</Typography> },
              { key: 'created', header: 'DATE', width: '1.2fr', sortValue: (inv) => inv.created || 0, render: (inv) => <Typography sx={{ color: t.textSecondary, fontSize: 13.5 }}>{fmtDate(inv.created)}</Typography> },
              // Read from the Stripe invoice description. Stamping the CURRENT
              // plan here would mislabel historical invoices, so an invoice with
              // no recognisable plan shows "-" instead of a guess.
              { key: 'plan', header: 'PLAN', width: '1.1fr', sortValue: (inv) => planOf(inv) ?? '', render: (inv) => <Typography sx={{ color: t.textSecondary, fontSize: 13.5 }}>{planOf(inv) ?? '-'}</Typography> },
              { key: 'amount', header: 'AMOUNT', width: '1fr', filterable: false, sortValue: (inv) => (inv.status === 'paid' ? inv.amount_paid : inv.amount_due), render: (inv) => <Typography sx={{ color: t.textPrimary, fontWeight: 700, fontSize: 13.5 }}>{money(inv.status === 'paid' ? inv.amount_paid : inv.amount_due, inv.currency)}</Typography> },
              { key: 'status', header: 'STATUS', width: '1fr', render: (inv) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: inv.status === 'paid' ? t.success : t.warning }} />
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: inv.status === 'paid' ? t.success : t.warning, textTransform: 'capitalize' }}>{inv.status}</Typography>
                </Box>
              ) },
            ]}
            rowActions={(inv) => (
              // An open invoice needs paying, not downloading — send those to the
              // Stripe hosted invoice page. Paid invoices keep the PDF download.
              inv.status === 'open' && inv.hosted_invoice_url ? (
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => window.open(inv.hosted_invoice_url as string, '_blank', 'noopener,noreferrer')}
                  sx={{ bgcolor: t.gold, color: '#000', fontWeight: 700, fontSize: 12, px: 1.5, '&:hover': { bgcolor: t.gold } }}
                >
                  Pay now
                </Button>
              ) : (
                <IconButton size="small" disabled={!inv.invoice_pdf && !inv.hosted_invoice_url} onClick={() => { const u = inv.invoice_pdf || inv.hosted_invoice_url; if (u) window.open(u, '_blank', 'noopener,noreferrer'); }} sx={{ color: t.gold }}>
                  <FileDownloadOutlined fontSize="small" />
                </IconButton>
              )
            )}
            actionsHeader=""
          />
        )}
      </Box>

      {/* Notifications — sign out / delete account moved up into Password & Security,
          so this stands alone as a full-width preferences panel rather than being
          artificially paired with an unrelated, sparser card. */}
      <Box sx={cardSx}>
        <Box sx={{ mb: 2 }}>{heading(MailOutlineOutlined, 'Email Notifications')}</Box>
        {/* Each toggle says what it actually controls. The labels alone left the
            reader to infer what "Product news & offers" would send them. */}
        {([
          { k: 'reportReady', label: 'Report ready notifications', hint: 'Get notified when your reports are ready.' },
          { k: 'deadlines', label: 'Incentives & deadline reminders', hint: 'Receive reminders for deadlines and incentives.' },
          { k: 'product', label: 'Product news & offers', hint: 'Stay updated on new features and offers.' },
        ] as const).map((row) => (
          <Box
            key={row.k}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) minmax(0, 1.3fr)' },
              alignItems: 'center',
              columnGap: 2,
              py: 0.25,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <Checkbox
                checked={notifs[row.k]}
                onChange={(e) => setNotifs((n) => ({ ...n, [row.k]: e.target.checked }))}
                sx={{ color: t.gold, '&.Mui-checked': { color: t.gold }, py: 0.5 }}
              />
              <Typography sx={{ color: t.textPrimary, fontSize: 14 }}>{row.label}</Typography>
            </Box>
            <Typography sx={{ color: t.textSecondary, fontSize: 13, pl: { xs: 5.25, sm: 0 } }}>
              {row.hint}
            </Typography>
          </Box>
        ))}
      </Box>

      <Dialog
        open={pwOpen}
        onClose={pwSaving ? undefined : closePasswordDialog}
        fullWidth
        maxWidth="xs"
        slotProps={{ paper: { sx: { bgcolor: t.cardBg, border: `1px solid ${t.border}`, borderRadius: 2 } } }}
      >
        <DialogTitle sx={{ color: t.textPrimary, fontWeight: 700 }}>Change password</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={(e) => { e.preventDefault(); void submitPasswordChange(); }}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 0.5 }}
          >
            {pwError && <Alert severity="error" sx={{ fontSize: 13 }}>{pwError}</Alert>}
            <Typography sx={{ color: t.textSecondary, fontSize: 13, lineHeight: 1.6 }}>
              Confirming your current password keeps someone who finds an open session
              from locking you out of your own account.
            </Typography>
            <TextField
              label="Current password"
              type={pwShow ? 'text' : 'password'}
              value={pwCurrent}
              onChange={(e) => setPwCurrent(e.target.value)}
              autoComplete="current-password"
              autoFocus
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setPwShow((v) => !v)} edge="end" size="small"
                        aria-label={pwShow ? 'Hide passwords' : 'Show passwords'}>
                        {pwShow ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="New password"
              type={pwShow ? 'text' : 'password'}
              value={pwNext}
              onChange={(e) => setPwNext(e.target.value)}
              autoComplete="new-password"
              fullWidth
              error={pwTooShort || pwUnchanged}
              helperText={
                pwUnchanged
                  ? 'Choose a password different from your current one.'
                  : pwTooShort
                    ? 'At least 8 characters.'
                    : ' '
              }
            />
            <TextField
              label="Confirm new password"
              type={pwShow ? 'text' : 'password'}
              value={pwConfirm}
              onChange={(e) => setPwConfirm(e.target.value)}
              autoComplete="new-password"
              fullWidth
              error={pwMismatch}
              helperText={pwMismatch ? 'Passwords do not match.' : ' '}
            />
            {/* Submits the form on Enter, which is how a three-field password dialog
                is expected to behave. */}
            <button type="submit" hidden aria-hidden />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={closePasswordDialog} disabled={pwSaving} sx={{ color: t.textSecondary }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => void submitPasswordChange()}
            disabled={!pwValid || pwSaving}
            startIcon={pwSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {pwSaving ? 'Saving...' : 'Update password'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        title="Request account deletion"
        message="We retain your account and reports for 30 days after you request deletion, then permanently delete everything. You can contact support within that window to cancel. Please let us know why you are leaving."
        confirmLabel="Request deletion"
        destructive
        loading={deleting}
        reasons={ACCOUNT_DELETE_REASONS}
        reasonLabel="Reason for leaving"
        reasonRequired
        onConfirm={confirmDeleteAccount}
        onClose={() => setDeleteOpen(false)}
      />
    </Box>
  );
}
