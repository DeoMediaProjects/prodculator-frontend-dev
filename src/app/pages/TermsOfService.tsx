import { Box, Container, Typography, Link } from '@mui/material';
import { useThemeMode, tokens } from '@/app/theme/AppTheme';
import { PageHeader } from '@/app/components/common/PageHeader';
import { SiteFooter } from '@/app/components/common/SiteFooter';

export function TermsOfService() {
  const { mode } = useThemeMode();
  const t = tokens(mode);

  return (
    <Box sx={{ bgcolor: t.pageBg, minHeight: '100dvh' }}>
      <PageHeader />
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: t.gold }}>
          Terms of Service
        </Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 6 }}>
          Last Updated: January 24, 2026
        </Typography>

        <Box sx={{ '& h4': { color: t.gold, fontWeight: 700, mt: 4, mb: 2 }, '& p': { color: t.textPrimary, mb: 2, lineHeight: 1.8 }, '& ul': { color: t.textPrimary, mb: 2, pl: 3 }, '& li': { mb: 1 } }}>

          <Typography variant="h4">1. Acceptance of Terms</Typography>
          <Typography>
            By accessing or using Prodculator ("the Platform", "Service", or "we"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this Platform.
          </Typography>

          <Typography variant="h4">2. Service Description</Typography>
          <Typography>
            Prodculator is a professional platform for film producers that provides:
          </Typography>
          <ul>
            <li><strong>Individual Subscriptions:</strong> Script analysis, production location strategy, tax incentive calculations, comparable productions intelligence, territory comparison tools, and interactive what if calculators for individual producers, directors, and studios.</li>
            <li><strong>Comparison Tools:</strong> Side by side territory comparison tool and interactive what if calculator for scenario planning, available to all tiers with usage limits based on subscription level.</li>
            <li><strong>Business Intelligence Solutions:</strong> Territory intelligence reports, production APIs, aggregate market data, and custom reporting for film commissions, government agencies, streamers, studios, equipment rental companies, and production service providers.</li>
          </ul>

          <Typography variant="h4">3. Data Accuracy & Limitations</Typography>
          <Typography>
            <strong>3.1 Indicative Data:</strong> All production data, tax incentive rates, cost data, and market intelligence provided through the Platform are indicative estimates based on cached datasets, third party APIs, and internally curated sources. Data is versioned and includes "last verified" dates.
          </Typography>
          <Typography>
            <strong>3.2 Not Real Time:</strong> Data is NOT real time and should not be relied upon as the sole basis for financial, legal, or production decisions. Users must independently verify all data with official government sources, legal counsel, tax advisors, and industry professionals.
          </Typography>
          <Typography>
            <strong>3.3 No Guarantee:</strong> We do not guarantee the accuracy, completeness, or timeliness of any data. Tax incentive rates, production costs, and location availability are subject to change without notice by external authorities. Some territories have a history of delayed incentive payments or administrative processing challenges, and this can change in either direction over time; you should verify current payment timelines directly with the relevant territory's film commission or tax authority before relying on any incentive figure. Where our data records such a risk, the report labels the programme's bankability so the figure is not presented as dependable finance. Inclusion of a territory in our database is not an endorsement or a recommendation to film there, and you must conduct your own due diligence on any territory you are considering.
          </Typography>
          <Typography>
            <strong>3.4 User Responsibility:</strong> Users are solely responsible for verifying all information before making production, financial, or legal commitments.
          </Typography>

          <Typography variant="h4">4. Subscription Plans (Individual Users)</Typography>
          <Typography>
            <strong>4.1 Available Plans:</strong>
          </Typography>
          <ul>
            <li><strong>Explorer (free):</strong> 1 report, limited to the top 3 territories, with premium sections withheld from the output</li>
            <li><strong>Single Report (one off):</strong> $40 / £35 per report. One full report covering all available territories, with no subscription</li>
            <li><strong>Professional:</strong> $61 / £49 per month, or $49 / £39 per month billed annually ($588 / £468 per year). 1 report per billing period, limited to the top 5 territories, full report sections, Territory Comparison and the What If Calculator</li>
            <li><strong>Producer:</strong> $149 / £119 per month, or $119 / £95 per month billed annually ($1,428 / £1,140 per year). 3 reports per billing period, no territory cap, Excel export, Investor Summary PDF and editable project details</li>
            <li><strong>Studio:</strong> $299 / £239 per month, or $239 / £199 per month billed annually ($2,868 / £2,388 per year). 10 reports per billing period, no territory cap, everything in Producer, plus shareable report links</li>
          </ul>
          <Typography>
            Report allowances are per billing period and are enforced by the Platform. Pay per report credits are separate from a subscription allowance and do not expire. Where a plan is described as having no territory cap, every territory the Platform holds active incentive data for is included in the report.
          </Typography>
          <Typography>
            <strong>4.2 Billing:</strong> Subscriptions are billed in advance on a monthly or annual basis in USD or GBP (based on payment currency, not user location). All fees are non refundable except as required by law.
          </Typography>
          <Typography>
            <strong>4.3 Currency Tracking:</strong> Your account is tracked in the currency you paid in (USD or GBP). All future invoices will be in the same currency unless you manually change your payment method.
          </Typography>
          <Typography>
            <strong>4.4 Automatic Renewal:</strong> Subscriptions automatically renew unless cancelled at least 24 hours before the renewal date. You may cancel at any time from your account dashboard.
          </Typography>
          <Typography>
            <strong>4.5 Plan Changes:</strong> You may upgrade or downgrade your plan at any time. Upgrades are prorated; downgrades take effect at the next billing cycle.
          </Typography>
          <Typography>
            <strong>4.6 Usage Limits:</strong> The limit the Platform enforces is the number of reports per billing period, and the number of territories included in a report, as set out in section 4.1. Territory Comparison and the What If Calculator are not separately metered. All plans are subject to reasonable fair use, and we reserve the right to throttle or temporarily suspend access for abusive usage patterns (e.g., automated scraping, excessive API calls).
          </Typography>

          <Typography variant="h4">5. Business Intelligence Solutions</Typography>
          <Typography>
            <strong>5.1 Custom Contracts:</strong> Enterprise clients (film commissions, streamers, studios, equipment rental companies, and production service providers) enter into separate written agreements with custom pricing, service levels, and deliverables.
          </Typography>
          <Typography>
            <strong>5.2 Products & Services:</strong>
          </Typography>
          <ul>
            <li><strong>Territory Intelligence Reports:</strong> Market analysis for film commissions (monthly, quarterly, or annual delivery)</li>
            <li><strong>Production API Access:</strong> RESTful API for real time production location data and incentive tracking</li>
            <li><strong>Market Demand Forecasting:</strong> Production pipeline forecasts for equipment rental and service providers</li>
            <li><strong>Custom Report Builder:</strong> White label report generation with custom branding</li>
            <li><strong>Aggregate Data Licensing:</strong> Aggregated production trend data for commercial use, derived only from productions whose owners have consented under section 6.3 and subject to the privacy floors described there</li>
          </ul>
          <Typography>
            <strong>5.3 Service Level Agreements (SLAs):</strong> Enterprise clients receive guaranteed uptime SLAs (typically 99.5% or higher) and priority support as outlined in their individual contracts.
          </Typography>
          <Typography>
            <strong>5.4 Data Licensing & Commercial Use:</strong> Enterprise clients may use licensed data internally for decision making, policy development, and operational planning. Data may NOT be resold, redistributed, or published publicly without explicit written permission.
          </Typography>
          <Typography>
            <strong>5.5 API Terms:</strong> API access is subject to rate limits, usage monitoring, and security requirements as specified in individual enterprise agreements. API keys are confidential and must not be shared publicly.
          </Typography>
          <Typography>
            <strong>5.6 Automated Report Delivery:</strong> Enterprise clients with automated report delivery receive reports via email on scheduled dates. Delivery failures due to email filters or incorrect recipient addresses are not considered service failures.
          </Typography>
          <Typography>
            <strong>5.7 Termination:</strong> Either party may terminate an enterprise agreement with 30 days written notice unless otherwise specified in the contract. Unused prepaid amounts are non refundable.
          </Typography>

          <Typography variant="h4">6. Intellectual Property</Typography>
          <Typography>
            <strong>6.1 Platform Ownership:</strong> The Platform, including all software, algorithms, designs, trademarks, and content (excluding user uploaded scripts), is the exclusive property of Prodculator and protected by copyright, trademark, and intellectual property laws.
          </Typography>
          <Typography>
            <strong>6.2 User Scripts:</strong> You retain all rights to scripts you upload. By uploading, you grant us a limited, non exclusive license to receive your script, analyse it, transmit it to the service providers described in section 8.2 where necessary to perform that analysis, and generate the intelligence report you requested. That license extends no further: it does not permit us to use your script for any other purpose, and it is not a license for the Production Intelligence processing in section 6.3, which requires your separate consent.
          </Typography>
          <Typography id="section-6-3" sx={{ scrollMarginTop: '96px' }}>
            <strong>6.3 Pseudonymised Metadata for Production Intelligence (opt in only):</strong> This is an optional, secondary use of your data and it does not happen unless you consent to it. Consent is requested by a separate tick box at the point of upload, is off by default, and is distinct from your acceptance of these Terms. Where you have consented, we extract pseudonymised metadata (crew size estimates, equipment requirements, cast scale indicators, production complexity, budget band, format, genre, and territories under consideration) to power our Production Intelligence Dashboard. That data is aggregated with data from other productions to show industry trends (e.g., "Average crew size for action productions: 85 people"), and the aggregate may be shared with enterprise clients such as film commissions, studios, and equipment rental companies. Your script's specific content, title, character names, dialogue, and plot are never used or shared for this purpose.
          </Typography>
          <Typography>
            We describe this metadata as pseudonymised rather than anonymised because it is stored against an internal reference for your script. That reference is what allows us to update or delete the record, but it also means we could link the record back to you, so we do not claim it is fully anonymous. Privacy floors are applied before any figure reaches an enterprise client, so small groups are suppressed rather than displayed.
          </Typography>
          <Typography>
            Declining has no effect on your access to the Platform, on the script analysis and report generation service, on the contents of your report, or on your plan. If you withdraw consent, the metadata previously extracted from that script is deleted from the aggregation pool. See section 4.6 of our Privacy Policy for the corresponding description.
          </Typography>
          <Typography>
            <strong>6.4 Generated Reports:</strong> Intelligence reports generated by the Platform are licensed to you for internal use only. You may share reports with collaborators, investors, and production teams but may not resell, redistribute, or publish reports commercially without written permission.
          </Typography>
          <Typography>
            <strong>6.5 Enterprise Deliverables:</strong> Reports, data, and analyses delivered to enterprise clients under B2B contracts are licensed for internal organizational use as specified in individual agreements.
          </Typography>

          <Typography variant="h4">7. Prohibited Uses</Typography>
          <Typography>
            You may not:
          </Typography>
          <ul>
            <li>Use the Platform to collect personally identifiable information (PII) or sensitive personal data</li>
            <li>Reverse engineer, decompile, or attempt to extract source code</li>
            <li>Resell, redistribute, or sublicense access to the Platform</li>
            <li>Use automated scripts or bots to scrape data</li>
            <li>Upload scripts containing illegal content, hate speech, or copyrighted material you don't own</li>
            <li>Share API keys publicly or use API access beyond contracted rate limits</li>
            <li>Violate any applicable laws or regulations</li>
          </ul>

          <Typography variant="h4">8. Privacy & Data Protection</Typography>
          <Typography>
            Your use of the Platform is also governed by our <Link href="/privacy" sx={{ color: t.gold }}>Privacy Policy</Link>. We are committed to GDPR compliance and do not collect or store PII beyond what is necessary for account management and billing.
          </Typography>
          <Typography>
            <strong>8.1 Script Confidentiality:</strong> We treat all uploaded scripts as confidential. Generating your report requires script content to be transmitted over an encrypted connection to the artificial intelligence service provider identified in section 8.2 for the purpose of performing the analysis you requested. Apart from that processing, we do not sell your scripts, disclose them to third parties for those parties' own independent purposes, use them for advertising, or use them to train our own models. We do not write the uploaded file itself to persistent storage; script text is extracted in memory for analysis.
          </Typography>

          {/*
            TODO (legal, retain until confirmed): section 8.2 is deliberately
            limited to what is verifiable from this repository. The following are
            NOT established anywhere in the repo or in any agreement available
            here, and must be confirmed against the signed provider terms and the
            live account settings before being asserted in user-facing text:
              - whether Google retains submitted prompts, and for how long;
              - whether Google's terms exclude API inputs from training
                of their general-purpose models;
              - whether the account has opted into any model-improvement or
                data-sharing programme in the provider console;
              - DPA status, subprocessor status, and any express confidentiality
                undertaking for the provider;
              - whether zero data retention is enabled on the account.
            What IS verified for the Gemini-only rollout: the application uses
            the Gemini API for report-generation requests and sends no feedback,
            evaluation, fine-tuning or model-improvement payload. Do not upgrade
            this wording from the provider's public marketing pages.
          */}
          <Typography>
            <strong>8.2 Artificial Intelligence Processing:</strong> The Platform's report analysis uses the <strong>Google Gemini API</strong>. Generating a script-based report requires sending script text to that provider for the requested analysis. We do not use another AI provider as an automatic failover: if Gemini is unavailable, report generation is unavailable. We do not submit your script to Google for feedback, evaluation, fine-tuning or model improvement.
          </Typography>
          <Typography>
            We make no representation in these Terms about Google's own data retention periods, use of submitted data for training general-purpose models, or the specific contractual protections we hold with Google. If you require documented assurances on those points before uploading material, contact us and we will confirm the current position in writing.
          </Typography>
          <Typography>
            <strong>8.3 Enterprise Data Security:</strong> Enterprise clients with API access receive encrypted connections (HTTPS/TLS) and may request data processing agreements (DPAs) upon request.
          </Typography>

          <Typography variant="h4">9. Disclaimers & Limitation of Liability</Typography>
          <Typography>
            <strong>9.1 "AS IS" Service:</strong> The Platform is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, or non infringement.
          </Typography>
          <Typography>
            <strong>9.2 No Professional Advice:</strong> The Platform does not provide legal, tax, financial, or professional advice. Consult qualified professionals before making production, financial, or legal decisions.
          </Typography>
          <Typography>
            <strong>9.3 Limitation of Liability:</strong> To the maximum extent permitted by law, Prodculator shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to lost profits, lost revenue, or lost productions, arising from your use of the Platform.
          </Typography>
          <Typography>
            <strong>9.4 Maximum Liability:</strong> Our total liability to you for any claims arising from use of the Platform shall not exceed the amount you paid us in the 12 months preceding the claim (or $100, whichever is greater).
          </Typography>
          <Typography>
            <strong>9.5 Third Party Data Errors:</strong> We rely on third party APIs and government databases for the reference data behind our analysis (incentive rates, festival calendars, grant programmes, exchange rates). We are not liable for errors, omissions, or changes in those third party data sources. This clause concerns the accuracy of reference data only; the separate matter of which providers receive your script content is disclosed in section 8.2.
          </Typography>

          <Typography variant="h4">10. Termination</Typography>
          <Typography>
            <strong>10.1 By You:</strong> You may cancel your subscription at any time from your account dashboard. Cancellation takes effect at the end of your current billing period.
          </Typography>
          <Typography>
            <strong>10.2 By Us:</strong> We reserve the right to suspend or terminate accounts that violate these Terms, engage in prohibited uses, or pose security risks.
          </Typography>
          <Typography>
            <strong>10.3 Effect of Termination:</strong> Upon termination, you lose access to the Platform and all associated data. We may delete your account data after 30 days. Deletion after that period is discretionary rather than automatic, so if you require your data to be erased you should make an erasure request using the contact route in our Privacy Policy, and we will action it.
          </Typography>

          <Typography variant="h4">11. Modifications to Terms</Typography>
          <Typography>
            We reserve the right to modify these Terms at any time. Material changes will be communicated via email or in app notification at least 30 days before taking effect. Continued use of the Platform after changes constitutes acceptance.
          </Typography>

          <Typography variant="h4">12. Governing Law & Dispute Resolution</Typography>
          <Typography>
            <strong>12.1 Governing Law:</strong> These Terms are governed by the laws of England and Wales (for GBP customers) or California, USA (for USD customers), without regard to conflict of law principles.
          </Typography>
          <Typography>
            <strong>12.2 Dispute Resolution:</strong> Any disputes shall first be subject to good faith negotiation. If unresolved, disputes shall be resolved through binding arbitration in accordance with the rules of the London Court of International Arbitration (for GBP customers) or JAMS (for USD customers).
          </Typography>
          <Typography>
            <strong>12.3 Class Action Waiver:</strong> You agree to resolve disputes individually and waive any right to participate in class actions or collective proceedings.
          </Typography>

          <Typography variant="h4">13. Enterprise Specific Provisions</Typography>
          <Typography>
            <strong>13.1 Government Procurement:</strong> Film commissions and government agencies may be subject to additional procurement regulations. Custom addendums can be provided upon request.
          </Typography>
          <Typography>
            <strong>13.2 Data Processing Agreements:</strong> Enterprise clients may request Data Processing Agreements (DPAs) for GDPR compliance, provided at no additional cost.
          </Typography>
          <Typography>
            <strong>13.3 Export Compliance:</strong> Enterprise clients using our API or data exports agree to comply with all applicable export control laws and regulations.
          </Typography>

          <Typography variant="h4">14. Contact Information</Typography>
          <Typography>
            For questions about these Terms or to request enterprise contracts, contact us at:
          </Typography>
          <Typography>
            <strong>Email:</strong> legal@prodculator.com<br />
            <strong>Enterprise Sales:</strong> enterprise@prodculator.com<br />
            <strong>Support:</strong> support@prodculator.com
          </Typography>

          <Typography variant="h4">15. Severability</Typography>
          <Typography>
            If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited or eliminated to the minimum extent necessary, and the remaining provisions will remain in full force and effect.
          </Typography>

          <Typography variant="h4">16. Entire Agreement</Typography>
          <Typography>
            These Terms, together with our Privacy Policy and any enterprise contracts, constitute the entire agreement between you and Prodculator regarding use of the Platform.
          </Typography>

          <Box sx={{ mt: 6, pt: 4, borderTop: `1px solid ${t.border}` }}>
            <Typography variant="body2" sx={{ color: t.textSecondary }}>
              <strong>Version:</strong> 2.0 (Business Intelligence Updated)<br />
              <strong>Effective Date:</strong> January 24, 2026<br />
              <strong>Previous Version:</strong> 1.0 (Individual Users Only)
            </Typography>
          </Box>
        </Box>
      </Container>

      <SiteFooter />
    </Box>
  );
}
import { Box, Container, Typography, Link } from '@mui/material';
import { useThemeMode, tokens } from '@/app/theme/AppTheme';
import { PageHeader } from '@/app/components/common/PageHeader';
import { SiteFooter } from '@/app/components/common/SiteFooter';

export function TermsOfService() {
  const { mode } = useThemeMode();
  const t = tokens(mode);

  return (
    <Box sx={{ bgcolor: t.pageBg, minHeight: '100dvh' }}>
      <PageHeader />
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: t.gold }}>
          Terms of Service
        </Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 6 }}>
          Last Updated: January 24, 2026
        </Typography>

        <Box sx={{ '& h4': { color: t.gold, fontWeight: 700, mt: 4, mb: 2 }, '& p': { color: t.textPrimary, mb: 2, lineHeight: 1.8 }, '& ul': { color: t.textPrimary, mb: 2, pl: 3 }, '& li': { mb: 1 } }}>

          <Typography variant="h4">1. Acceptance of Terms</Typography>
          <Typography>
            By accessing or using Prodculator ("the Platform", "Service", or "we"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this Platform.
          </Typography>

          <Typography variant="h4">2. Service Description</Typography>
          <Typography>
            Prodculator is a professional platform for film producers that provides:
          </Typography>
          <ul>
            <li><strong>Individual Subscriptions:</strong> Script analysis, production location strategy, tax incentive calculations, comparable productions intelligence, territory comparison tools, and interactive what if calculators for individual producers, directors, and studios.</li>
            <li><strong>Comparison Tools:</strong> Side by side territory comparison tool and interactive what if calculator for scenario planning, available to all tiers with usage limits based on subscription level.</li>
            <li><strong>Business Intelligence Solutions:</strong> Territory intelligence reports, production APIs, aggregate market data, and custom reporting for film commissions, government agencies, streamers, studios, equipment rental companies, and production service providers.</li>
          </ul>

          <Typography variant="h4">3. Data Accuracy & Limitations</Typography>
          <Typography>
            <strong>3.1 Indicative Data:</strong> All production data, tax incentive rates, cost data, and market intelligence provided through the Platform are indicative estimates based on cached datasets, third party APIs, and internally curated sources. Data is versioned and includes "last verified" dates.
          </Typography>
          <Typography>
            <strong>3.2 Not Real Time:</strong> Data is NOT real time and should not be relied upon as the sole basis for financial, legal, or production decisions. Users must independently verify all data with official government sources, legal counsel, tax advisors, and industry professionals.
          </Typography>
          <Typography>
            <strong>3.3 No Guarantee:</strong> We do not guarantee the accuracy, completeness, or timeliness of any data. Tax incentive rates, production costs, and location availability are subject to change without notice by external authorities. Some territories have a history of delayed incentive payments or administrative processing challenges, and this can change in either direction over time; you should verify current payment timelines directly with the relevant territory's film commission or tax authority before relying on any incentive figure. Where our data records such a risk, the report labels the programme's bankability so the figure is not presented as dependable finance. Inclusion of a territory in our database is not an endorsement or a recommendation to film there, and you must conduct your own due diligence on any territory you are considering.
          </Typography>
          <Typography>
            <strong>3.4 User Responsibility:</strong> Users are solely responsible for verifying all information before making production, financial, or legal commitments.
          </Typography>

          <Typography variant="h4">4. Subscription Plans (Individual Users)</Typography>
          <Typography>
            <strong>4.1 Available Plans:</strong>
          </Typography>
          <ul>
            <li><strong>Explorer (free):</strong> 1 report, limited to the top 3 territories, with premium sections withheld from the output</li>
            <li><strong>Single Report (one off):</strong> $40 / £35 per report. One full report covering all available territories, with no subscription</li>
            <li><strong>Professional:</strong> $61 / £49 per month, or $49 / £39 per month billed annually ($588 / £468 per year). 1 report per billing period, limited to the top 5 territories, full report sections, Territory Comparison and the What If Calculator</li>
            <li><strong>Producer:</strong> $149 / £119 per month, or $119 / £95 per month billed annually ($1,428 / £1,140 per year). 3 reports per billing period, no territory cap, Excel export, Investor Summary PDF and editable project details</li>
            <li><strong>Studio:</strong> $299 / £239 per month, or $239 / £199 per month billed annually ($2,868 / £2,388 per year). 10 reports per billing period, no territory cap, everything in Producer, plus shareable report links</li>
          </ul>
          <Typography>
            Report allowances are per billing period and are enforced by the Platform. Pay per report credits are separate from a subscription allowance and do not expire. Where a plan is described as having no territory cap, every territory the Platform holds active incentive data for is included in the report.
          </Typography>
          <Typography>
            <strong>4.2 Billing:</strong> Subscriptions are billed in advance on a monthly or annual basis in USD or GBP (based on payment currency, not user location). All fees are non refundable except as required by law.
          </Typography>
          <Typography>
            <strong>4.3 Currency Tracking:</strong> Your account is tracked in the currency you paid in (USD or GBP). All future invoices will be in the same currency unless you manually change your payment method.
          </Typography>
          <Typography>
            <strong>4.4 Automatic Renewal:</strong> Subscriptions automatically renew unless cancelled at least 24 hours before the renewal date. You may cancel at any time from your account dashboard.
          </Typography>
          <Typography>
            <strong>4.5 Plan Changes:</strong> You may upgrade or downgrade your plan at any time. Upgrades are prorated; downgrades take effect at the next billing cycle.
          </Typography>
          <Typography>
            <strong>4.6 Usage Limits:</strong> The limit the Platform enforces is the number of reports per billing period, and the number of territories included in a report, as set out in section 4.1. Territory Comparison and the What If Calculator are not separately metered. All plans are subject to reasonable fair use, and we reserve the right to throttle or temporarily suspend access for abusive usage patterns (e.g., automated scraping, excessive API calls).
          </Typography>

          <Typography variant="h4">5. Business Intelligence Solutions</Typography>
          <Typography>
            <strong>5.1 Custom Contracts:</strong> Enterprise clients (film commissions, streamers, studios, equipment rental companies, and production service providers) enter into separate written agreements with custom pricing, service levels, and deliverables.
          </Typography>
          <Typography>
            <strong>5.2 Products & Services:</strong>
          </Typography>
          <ul>
            <li><strong>Territory Intelligence Reports:</strong> Market analysis for film commissions (monthly, quarterly, or annual delivery)</li>
            <li><strong>Production API Access:</strong> RESTful API for real time production location data and incentive tracking</li>
            <li><strong>Market Demand Forecasting:</strong> Production pipeline forecasts for equipment rental and service providers</li>
            <li><strong>Custom Report Builder:</strong> White label report generation with custom branding</li>
            <li><strong>Aggregate Data Licensing:</strong> Aggregated production trend data for commercial use, derived only from productions whose owners have consented under section 6.3 and subject to the privacy floors described there</li>
          </ul>
          <Typography>
            <strong>5.3 Service Level Agreements (SLAs):</strong> Enterprise clients receive guaranteed uptime SLAs (typically 99.5% or higher) and priority support as outlined in their individual contracts.
          </Typography>
          <Typography>
            <strong>5.4 Data Licensing & Commercial Use:</strong> Enterprise clients may use licensed data internally for decision making, policy development, and operational planning. Data may NOT be resold, redistributed, or published publicly without explicit written permission.
          </Typography>
          <Typography>
            <strong>5.5 API Terms:</strong> API access is subject to rate limits, usage monitoring, and security requirements as specified in individual enterprise agreements. API keys are confidential and must not be shared publicly.
          </Typography>
          <Typography>
            <strong>5.6 Automated Report Delivery:</strong> Enterprise clients with automated report delivery receive reports via email on scheduled dates. Delivery failures due to email filters or incorrect recipient addresses are not considered service failures.
          </Typography>
          <Typography>
            <strong>5.7 Termination:</strong> Either party may terminate an enterprise agreement with 30 days written notice unless otherwise specified in the contract. Unused prepaid amounts are non refundable.
          </Typography>

          <Typography variant="h4">6. Intellectual Property</Typography>
          <Typography>
            <strong>6.1 Platform Ownership:</strong> The Platform, including all software, algorithms, designs, trademarks, and content (excluding user uploaded scripts), is the exclusive property of Prodculator and protected by copyright, trademark, and intellectual property laws.
          </Typography>
          <Typography>
            <strong>6.2 User Scripts:</strong> You retain all rights to scripts you upload. By uploading, you grant us a limited, non exclusive license to receive your script, analyse it, transmit it to the service providers described in section 8.2 where necessary to perform that analysis, and generate the intelligence report you requested. That license extends no further: it does not permit us to use your script for any other purpose, and it is not a license for the Production Intelligence processing in section 6.3, which requires your separate consent.
          </Typography>
          <Typography id="section-6-3" sx={{ scrollMarginTop: '96px' }}>
            <strong>6.3 Pseudonymised Metadata for Production Intelligence (opt in only):</strong> This is an optional, secondary use of your data and it does not happen unless you consent to it. Consent is requested by a separate tick box at the point of upload, is off by default, and is distinct from your acceptance of these Terms. Where you have consented, we extract pseudonymised metadata (crew size estimates, equipment requirements, cast scale indicators, production complexity, budget band, format, genre, and territories under consideration) to power our Production Intelligence Dashboard. That data is aggregated with data from other productions to show industry trends (e.g., "Average crew size for action productions: 85 people"), and the aggregate may be shared with enterprise clients such as film commissions, studios, and equipment rental companies. Your script's specific content, title, character names, dialogue, and plot are never used or shared for this purpose.
          </Typography>
          <Typography>
            We describe this metadata as pseudonymised rather than anonymised because it is stored against an internal reference for your script. That reference is what allows us to update or delete the record, but it also means we could link the record back to you, so we do not claim it is fully anonymous. Privacy floors are applied before any figure reaches an enterprise client, so small groups are suppressed rather than displayed.
          </Typography>
          <Typography>
            Declining has no effect on your access to the Platform, on the script analysis and report generation service, on the contents of your report, or on your plan. If you withdraw consent, the metadata previously extracted from that script is deleted from the aggregation pool. See section 4.6 of our Privacy Policy for the corresponding description.
          </Typography>
          <Typography>
            <strong>6.4 Generated Reports:</strong> Intelligence reports generated by the Platform are licensed to you for internal use only. You may share reports with collaborators, investors, and production teams but may not resell, redistribute, or publish reports commercially without written permission.
          </Typography>
          <Typography>
            <strong>6.5 Enterprise Deliverables:</strong> Reports, data, and analyses delivered to enterprise clients under B2B contracts are licensed for internal organizational use as specified in individual agreements.
          </Typography>

          <Typography variant="h4">7. Prohibited Uses</Typography>
          <Typography>
            You may not:
          </Typography>
          <ul>
            <li>Use the Platform to collect personally identifiable information (PII) or sensitive personal data</li>
            <li>Reverse engineer, decompile, or attempt to extract source code</li>
            <li>Resell, redistribute, or sublicense access to the Platform</li>
            <li>Use automated scripts or bots to scrape data</li>
            <li>Upload scripts containing illegal content, hate speech, or copyrighted material you don't own</li>
            <li>Share API keys publicly or use API access beyond contracted rate limits</li>
            <li>Violate any applicable laws or regulations</li>
          </ul>

          <Typography variant="h4">8. Privacy & Data Protection</Typography>
          <Typography>
            Your use of the Platform is also governed by our <Link href="/privacy" sx={{ color: t.gold }}>Privacy Policy</Link>. We are committed to GDPR compliance and do not collect or store PII beyond what is necessary for account management and billing.
          </Typography>
          <Typography>
            <strong>8.1 Script Confidentiality:</strong> We treat all uploaded scripts as confidential. Generating your report requires script content to be transmitted over an encrypted connection to the artificial intelligence service providers identified in section 8.2, which process it solely to perform the analysis you requested. Apart from that processing, we do not sell your scripts, disclose them to third parties for those parties' own independent purposes, use them for advertising, or use them to train our own models. We do not write the uploaded file itself to persistent storage; script text is extracted in memory for analysis.
          </Typography>

          {/*
            TODO (legal, retain until confirmed): section 8.2 is deliberately
            limited to what is verifiable from this repository. The following are
            NOT established anywhere in the repo or in any agreement available
            here, and must be confirmed against the signed provider terms and the
            live account settings before being asserted in user-facing text:
              - whether Anthropic or OpenAI retain submitted prompts, and for how long;
              - whether either provider's terms exclude API inputs from training
                of their general-purpose models;
              - whether either account has opted into any model-improvement or
                data-sharing programme in the provider console;
              - DPA status, subprocessor status, and any express confidentiality
                undertaking for each provider;
              - whether zero data retention is enabled on either account.
            What IS verified in code, and is all that 8.2 claims: the API clients
            are constructed with an API key and timeout only, and the application
            sends no feedback, evaluation, fine-tuning or model-improvement
            payload to either provider. Do not upgrade this wording from the
            providers' public marketing pages.
          */}
          <Typography>
            <strong>8.2 Artificial Intelligence Processing:</strong> The Platform's analysis is performed with the assistance of third party artificial intelligence providers, and a report cannot be generated without sending your script to one of them. <strong>Anthropic</strong> is currently our primary provider. <strong>OpenAI</strong> is configured as an automatic failover, and will receive the same script content if the request to Anthropic fails, so that your report can still be produced. Script content may therefore be transmitted to either provider, in each case solely as necessary to deliver the analysis you requested. We do not submit your script to either provider for feedback, evaluation, fine tuning, or model improvement.
          </Typography>
          <Typography>
            We make no representation in these Terms about either provider's own data retention periods, their use of submitted data for training their general purpose models, or the specific contractual protections we hold with them. If you require documented assurances on those points before uploading material, contact us and we will confirm the current position in writing.
          </Typography>
          <Typography>
            <strong>8.3 Enterprise Data Security:</strong> Enterprise clients with API access receive encrypted connections (HTTPS/TLS) and may request data processing agreements (DPAs) upon request.
          </Typography>

          <Typography variant="h4">9. Disclaimers & Limitation of Liability</Typography>
          <Typography>
            <strong>9.1 "AS IS" Service:</strong> The Platform is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, express or implied, including but not limited to warranties of merchantability, fitness for a particular purpose, or non infringement.
          </Typography>
          <Typography>
            <strong>9.2 No Professional Advice:</strong> The Platform does not provide legal, tax, financial, or professional advice. Consult qualified professionals before making production, financial, or legal decisions.
          </Typography>
          <Typography>
            <strong>9.3 Limitation of Liability:</strong> To the maximum extent permitted by law, Prodculator shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to lost profits, lost revenue, or lost productions, arising from your use of the Platform.
          </Typography>
          <Typography>
            <strong>9.4 Maximum Liability:</strong> Our total liability to you for any claims arising from use of the Platform shall not exceed the amount you paid us in the 12 months preceding the claim (or $100, whichever is greater).
          </Typography>
          <Typography>
            <strong>9.5 Third Party Data Errors:</strong> We rely on third party APIs and government databases for the reference data behind our analysis (incentive rates, festival calendars, grant programmes, exchange rates). We are not liable for errors, omissions, or changes in those third party data sources. This clause concerns the accuracy of reference data only; the separate matter of which providers receive your script content is disclosed in section 8.2.
          </Typography>

          <Typography variant="h4">10. Termination</Typography>
          <Typography>
            <strong>10.1 By You:</strong> You may cancel your subscription at any time from your account dashboard. Cancellation takes effect at the end of your current billing period.
          </Typography>
          <Typography>
            <strong>10.2 By Us:</strong> We reserve the right to suspend or terminate accounts that violate these Terms, engage in prohibited uses, or pose security risks.
          </Typography>
          <Typography>
            <strong>10.3 Effect of Termination:</strong> Upon termination, you lose access to the Platform and all associated data. We may delete your account data after 30 days. Deletion after that period is discretionary rather than automatic, so if you require your data to be erased you should make an erasure request using the contact route in our Privacy Policy, and we will action it.
          </Typography>

          <Typography variant="h4">11. Modifications to Terms</Typography>
          <Typography>
            We reserve the right to modify these Terms at any time. Material changes will be communicated via email or in app notification at least 30 days before taking effect. Continued use of the Platform after changes constitutes acceptance.
          </Typography>

          <Typography variant="h4">12. Governing Law & Dispute Resolution</Typography>
          <Typography>
            <strong>12.1 Governing Law:</strong> These Terms are governed by the laws of England and Wales (for GBP customers) or California, USA (for USD customers), without regard to conflict of law principles.
          </Typography>
          <Typography>
            <strong>12.2 Dispute Resolution:</strong> Any disputes shall first be subject to good faith negotiation. If unresolved, disputes shall be resolved through binding arbitration in accordance with the rules of the London Court of International Arbitration (for GBP customers) or JAMS (for USD customers).
          </Typography>
          <Typography>
            <strong>12.3 Class Action Waiver:</strong> You agree to resolve disputes individually and waive any right to participate in class actions or collective proceedings.
          </Typography>

          <Typography variant="h4">13. Enterprise Specific Provisions</Typography>
          <Typography>
            <strong>13.1 Government Procurement:</strong> Film commissions and government agencies may be subject to additional procurement regulations. Custom addendums can be provided upon request.
          </Typography>
          <Typography>
            <strong>13.2 Data Processing Agreements:</strong> Enterprise clients may request Data Processing Agreements (DPAs) for GDPR compliance, provided at no additional cost.
          </Typography>
          <Typography>
            <strong>13.3 Export Compliance:</strong> Enterprise clients using our API or data exports agree to comply with all applicable export control laws and regulations.
          </Typography>

          <Typography variant="h4">14. Contact Information</Typography>
          <Typography>
            For questions about these Terms or to request enterprise contracts, contact us at:
          </Typography>
          <Typography>
            <strong>Email:</strong> legal@prodculator.com<br />
            <strong>Enterprise Sales:</strong> enterprise@prodculator.com<br />
            <strong>Support:</strong> support@prodculator.com
          </Typography>

          <Typography variant="h4">15. Severability</Typography>
          <Typography>
            If any provision of these Terms is found to be unenforceable or invalid, that provision will be limited or eliminated to the minimum extent necessary, and the remaining provisions will remain in full force and effect.
          </Typography>

          <Typography variant="h4">16. Entire Agreement</Typography>
          <Typography>
            These Terms, together with our Privacy Policy and any enterprise contracts, constitute the entire agreement between you and Prodculator regarding use of the Platform.
          </Typography>

          <Box sx={{ mt: 6, pt: 4, borderTop: `1px solid ${t.border}` }}>
            <Typography variant="body2" sx={{ color: t.textSecondary }}>
              <strong>Version:</strong> 2.0 (Business Intelligence Updated)<br />
              <strong>Effective Date:</strong> January 24, 2026<br />
              <strong>Previous Version:</strong> 1.0 (Individual Users Only)
            </Typography>
          </Box>
        </Box>
      </Container>

      <SiteFooter />
    </Box>
  );
}
