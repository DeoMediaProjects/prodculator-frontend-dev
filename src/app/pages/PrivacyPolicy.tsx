import { Box, Container, Typography, Link } from '@mui/material';
import { useThemeMode, tokens } from '@/app/theme/AppTheme';
import { PageHeader } from '@/app/components/common/PageHeader';
import { SiteFooter } from '@/app/components/common/SiteFooter';

export function PrivacyPolicy() {
  const { mode } = useThemeMode();
  const t = tokens(mode);

  return (
    <Box sx={{ bgcolor: t.pageBg, minHeight: '100dvh' }}>
      <PageHeader />
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: t.gold }}>
          Privacy Policy
        </Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 6 }}>
          Last Updated: January 24, 2026
        </Typography>

        <Box sx={{ '& h4': { color: t.gold, fontWeight: 700, mt: 4, mb: 2 }, '& p': { color: t.textPrimary, mb: 2, lineHeight: 1.8 }, '& ul': { color: t.textPrimary, mb: 2, pl: 3 }, '& li': { mb: 1 } }}>

          <Typography variant="h4">1. Introduction</Typography>
          <Typography>
            Prodculator (operated by Deo Media Limited) (\"we\", \"us\", \"our\") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, and protect your personal information when you use our Platform, including both individual subscriptions and Business Intelligence solutions for organisations.
          </Typography>
          <Typography>
            <strong>Important:</strong> Prodculator is NOT designed for collecting personally identifiable information (PII) or securing highly sensitive personal data. This Platform is intended for professional film production intelligence only.
          </Typography>

          <Typography variant="h4">2. Information We Collect</Typography>
          
          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            2.1 Individual Users
          </Typography>
          <Typography>
            <strong>Account Information:</strong>
          </Typography>
          <ul>
            <li>Name, email address, password (hashed)</li>
            <li>Job role (Producer, Director, Studio Executive, etc.)</li>
            <li>Payment information (processed by Stripe; we do not store full credit card numbers)</li>
            <li>Billing currency (USD or GBP)</li>
            <li>Subscription plan and billing history</li>
          </ul>
          <Typography>
            <strong>Usage Data:</strong>
          </Typography>
          <ul>
            <li>Scripts uploaded (stored securely and confidentially)</li>
            <li>Reports generated (metadata: date, territories analyzed, report type)</li>
            <li>Feature usage (which tools you use, frequency)</li>
            <li>Comparison tool usage (territories selected, parameters used, number of comparisons)</li>
            <li>What if calculator usage (budget ranges, scenario parameters, saved calculations)</li>
            <li>Session data (login times, IP addresses, browser type)</li>
            <li>Engagement features (Territory Watchlist, Alert preferences, Festival tracking)</li>
          </ul>

          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            2.2 Business Intelligence Clients
          </Typography>
          <Typography>
            <strong>Organization Information:</strong>
          </Typography>
          <ul>
            <li>Organization name and type (Film Commission, Streamer, Equipment Rental, etc.)</li>
            <li>Contact person details (name, email, phone)</li>
            <li>Billing contact information</li>
            <li>Contract terms (MRR, currency, subscription frequency)</li>
            <li>Report recipients (email addresses for automated delivery)</li>
          </ul>
          <Typography>
            <strong>API Access Data:</strong>
          </Typography>
          <ul>
            <li>API keys (generated and encrypted)</li>
            <li>API usage logs (endpoint accessed, timestamp, response time, query parameters)</li>
            <li>Rate limit monitoring data</li>
            <li>System performance metrics (for SLA compliance)</li>
          </ul>
          <Typography>
            <strong>Report Delivery Data:</strong>
          </Typography>
          <ul>
            <li>Automated report generation timestamps</li>
            <li>Email delivery logs (sent/failed status, recipient list)</li>
            <li>Custom report templates and branding preferences</li>
          </ul>

          <Typography variant="h4">3. How We Use Your Information</Typography>
          
          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            3.1 Individual Users
          </Typography>
          <ul>
            <li><strong>Service Delivery:</strong> Process scripts, generate intelligence reports, provide location analysis</li>
            <li><strong>Account Management:</strong> Manage your subscription, billing, and account settings</li>
            <li><strong>Communication:</strong> Send transactional emails (password resets, billing confirmations, report ready notifications)</li>
            <li><strong>Feature Delivery:</strong> Enable Territory Watchlist, Incentive Rate Alerts, Festival Deadline Reminders, Grant Notifications</li>
            <li><strong>Product Improvement:</strong> Analyze usage patterns to improve features (anonymized data only)</li>
            <li><strong>Compliance:</strong> Comply with legal obligations, fraud prevention, and dispute resolution</li>
            <li><strong>Aggregate Production Intelligence (opt in only):</strong> Where, and only where, you have given your consent at the point of upload, we extract pseudonymised metadata from your script (crew size estimates, equipment requirements, production scale indicators) to create aggregate industry trend reports shown in our Production Intelligence Dashboard and shared with enterprise clients. Your script's content, title, character names, dialogue, and plot are never included. This is a secondary, optional use: if you do not consent, no metadata from your script is retained for this purpose, and you can still use the script analysis and report generation service in full. You may withdraw consent, and the metadata previously extracted from that script is deleted.</li>
          </ul>

          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            3.2 Enterprise Clients
          </Typography>
          <ul>
            <li><strong>Contract Fulfillment:</strong> Generate and deliver contracted reports on scheduled dates</li>
            <li><strong>API Access:</strong> Provide authenticated API access with usage monitoring</li>
            <li><strong>SLA Compliance:</strong> Monitor uptime, response times, and service quality</li>
            <li><strong>Billing & Invoicing:</strong> Generate invoices and track payments</li>
            <li><strong>Support & Communication:</strong> Provide enterprise support, contract management, and service updates</li>
            <li><strong>Aggregate Analytics:</strong> Create anonymized aggregate market reports (e.g., "Production trends across UK territories")</li>
          </ul>

          <Typography variant="h4">4. Data Storage & Security</Typography>
          <Typography>
            <strong>4.1 Encryption:</strong> All data is encrypted in transit (HTTPS/TLS 1.3) and at rest (AES 256).
          </Typography>
          <Typography>
            <strong>4.2 Access Controls:</strong> Strict role based access controls limit who can view your data internally.
          </Typography>
          <Typography>
            <strong>4.3 Script Confidentiality:</strong> Uploaded scripts are treated as confidential trade secrets. Generating your report requires script content to be securely transmitted to our contracted artificial intelligence service provider, which processes it solely to perform the analysis you requested (see section 5.1). Apart from that processing, we do not sell your scripts, disclose them to third parties for those parties' own independent purposes, use them for advertising, or use them to train our own AI models.
          </Typography>
          <Typography>
            <strong>4.4 API Security:</strong> API keys are hashed and encrypted. Enterprise clients receive unique keys with rate limiting and IP whitelisting (optional).
          </Typography>
          <Typography>
            <strong>4.5 Data Retention:</strong>
          </Typography>
          <ul>
            <li>Active user data: Retained for the duration of your subscription</li>
            <li>Cancelled accounts: Data deleted after 30 days (unless required for legal/tax purposes)</li>
            <li>Enterprise contracts: Data retained for the contract term + 7 years (for tax/legal compliance)</li>
            <li>API logs: Retained for 90 days for security and performance monitoring</li>
          </ul>
          <Typography>
            <strong>4.6 Production Intelligence Dashboard Pseudonymised Metadata (opt in only):</strong> This is an optional, secondary use of your data and it does not happen unless you consent to it. Consent is requested at the point of upload and is off by default. Where you have consented, we extract pseudonymised metadata (estimated crew size, camera equipment requirements, cast size indicators, production scale, budget band, format, genre, and territories under consideration) to power our Production Intelligence Dashboard, which shows aggregate industry trends (e.g., "Average crew size for action films: 85 people") and is shared with enterprise clients. Your specific script content, project title, character names, dialogue, and plot details are never included.
          </Typography>
          <Typography>
            We describe this metadata as pseudonymised rather than anonymised because it is stored against an internal reference for the script, which allows us to update or delete it later. That reference means the record could in principle be linked back to you by us, so we do not claim it is fully anonymous. It is aggregated with data from other productions before any figure is shown to an enterprise client, and privacy floors are applied so that small groups are suppressed rather than displayed.
          </Typography>
          <Typography>
            If you decline, no metadata from your script is retained for this purpose and your report is generated exactly as it otherwise would be: declining has no effect on the script analysis and report generation service, the contents of your report, or your plan. If you withdraw consent, the metadata previously extracted from that script is deleted from the aggregation pool.
          </Typography>

          <Typography variant="h4">5. Data Sharing & Third Parties</Typography>

          {/*
            TODO (legal, before any stronger AI assurance is published): the
            statements below are limited to what is verifiable from this
            repository's own code and configuration. The following contractual
            facts are NOT established anywhere in the repo and must be confirmed
            against the signed agreements before being asserted here:
              - whether Google retains submitted prompts, and for how long;
              - whether Google uses API inputs for model training;
              - whether a DPA is in place with Google;
              - whether zero data retention is enabled on the account;
              - Google's subprocessor status for personal data;
              - any express confidentiality undertaking.
            Do not soften or expand this section using the providers' public
            marketing pages. See the handover note accompanying this change.
          */}
          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            5.1 Artificial Intelligence Processing
          </Typography>
          <Typography>
            Generating a report is an AI assisted process, and it cannot be performed without sending your script to an AI provider. When you upload a script, its text is transmitted over an encrypted connection to a third party AI service provider, which analyses it and returns the structured findings we assemble into your report.
          </Typography>
          <Typography>
            Our AI provider for Scriptelligence report generation is the <strong>Google Gemini API</strong>. We do not configure an alternative AI provider for these requests. If Gemini is unavailable, report generation is unavailable rather than sending the script to another AI provider.
          </Typography>
          <Typography>
            We send script text to Google for the purpose of producing the analysis you asked for. We do not submit that text for advertising, feedback, fine-tuning or model improvement. This processing should not be confused with selling your script, publishing it, or exploiting it for any purpose other than generating your report.
          </Typography>
          <Typography>
            We do not store the uploaded file itself. Script text is extracted in memory to be analysed and is not written to our own file storage; what we retain is the resulting report, and, only if you have consented under section 4.6, the pseudonymised production metadata described there.
          </Typography>
          <Typography sx={{ fontStyle: 'italic' }}>
            We describe above only what we control and can verify. We do not make representations in this policy about Google's internal data retention periods, model training practices, or the specific contractual protections in place. If you are an enterprise customer, a film commission, or a rights holder and you need documented assurances on those points before uploading material, contact us and we will provide the current position in writing.
          </Typography>

          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            5.2 Other Service Providers
          </Typography>
          <Typography>
            We do NOT sell your personal data. We share data only in the following limited circumstances:
          </Typography>
          <ul>
            <li><strong>Payment Processors:</strong> Stripe (for payment processing)</li>
            <li><strong>Email Service:</strong> Brevo/AWS SES (for transactional emails and automated Business Intelligence report delivery)</li>
            <li><strong>AI Processing:</strong> Google Gemini API, which receives script text for report generation as described in section 5.1</li>
            <li><strong>Cloud Infrastructure:</strong> AWS/Google Cloud (for hosting and data storage)</li>
            <li><strong>Analytics:</strong> Google Analytics (anonymized usage data only; no PII)</li>
            <li><strong>Legal Requirements:</strong> When required by law, court order, or to protect our rights</li>
          </ul>
          <Typography>
            <strong>Third Party Data Sources:</strong> We integrate with government APIs and film commission databases to provide incentive data. These integrations do NOT share your personal information or uploaded scripts.
          </Typography>

          <Typography variant="h4">6. Enterprise Specific Privacy Terms</Typography>
          <Typography>
            <strong>6.1 Data Processing Agreements (DPAs):</strong> Enterprise clients may request a DPA for GDPR compliance at no additional cost.
          </Typography>
          <Typography>
            <strong>6.2 Data Ownership:</strong> Enterprise clients retain ownership of any proprietary data they provide. We license production data to enterprise clients under individual contracts.
          </Typography>
          <Typography>
            <strong>6.3 Aggregate Data:</strong> We may create anonymized, aggregate reports (e.g., "50% of productions in Q1 2026 filmed in Canada") for distribution to multiple enterprise clients. These reports contain NO identifiable information about individual productions or clients.
          </Typography>
          <Typography>
            <strong>6.4 API Data Usage:</strong> API query data (e.g., "Which territories did Client X query?") is logged for performance monitoring and security but is NOT shared with other clients.
          </Typography>
          <Typography>
            <strong>6.5 Report Recipient Privacy:</strong> Email addresses on enterprise report distribution lists are used solely for delivering contracted reports. We do not use these addresses for marketing.
          </Typography>

          <Typography variant="h4">7. Your Privacy Rights (GDPR & CCPA)</Typography>
          <Typography>
            If you are in the EU/UK (GDPR) or California (CCPA), you have the following rights:
          </Typography>
          <ul>
            <li><strong>Access:</strong> Request a copy of your personal data</li>
            <li><strong>Correction:</strong> Update inaccurate or incomplete data</li>
            <li><strong>Deletion:</strong> Request deletion of your data (subject to legal retention requirements)</li>
            <li><strong>Portability:</strong> Receive your data in a machine readable format</li>
            <li><strong>Objection:</strong> Object to certain processing activities (e.g., marketing emails)</li>
            <li><strong>Restriction:</strong> Request restriction of processing in certain circumstances</li>
            <li><strong>Withdrawal of Consent:</strong> Withdraw consent at any time (does not affect prior processing)</li>
          </ul>
          <Typography>
            To exercise these rights, email us at <strong>privacyprod@deomedia.net</strong> with your request. We will respond within 30 days.
          </Typography>

          <Typography variant="h4">8. Cookies & Tracking</Typography>
          <Typography>
            We use essential cookies for authentication and session management. We do NOT use invasive tracking or advertising cookies.
          </Typography>
          <ul>
            <li><strong>Essential Cookies:</strong> Session tokens, authentication (required for service functionality)</li>
            <li><strong>Analytics Cookies:</strong> Google Analytics (anonymized, no PII) you can opt out via browser settings</li>
            <li><strong>No Third Party Ads:</strong> We do not serve third party advertising or use advertising trackers</li>
          </ul>

          <Typography variant="h4">9. International Data Transfers</Typography>
          <Typography>
            <strong>9.1 Data Hosting:</strong> Data is hosted on secure servers in the EU (for European customers) and US (for North American customers).
          </Typography>
          <Typography>
            <strong>9.2 Cross Border Transfers:</strong> If you are outside these regions, your data may be transferred to and processed in the EU or US under Standard Contractual Clauses (SCCs) approved by the European Commission.
          </Typography>
          <Typography>
            <strong>9.3 Enterprise Clients:</strong> We can accommodate data residency requirements (e.g., "Data must stay in UK") for enterprise contracts upon request.
          </Typography>

          <Typography variant="h4">10. Children's Privacy</Typography>
          <Typography>
            The Platform is not intended for individuals under 18 years old. We do not knowingly collect data from minors. If we discover we have collected data from a minor, we will delete it immediately.
          </Typography>

          <Typography variant="h4">11. Marketing Communications</Typography>
          <Typography>
            <strong>11.1 Transactional Emails:</strong> We send transactional emails (password resets, billing confirmations, report delivery) as necessary for service delivery. You cannot opt out of these.
          </Typography>
          <Typography>
            <strong>11.2 Product Updates:</strong> We may occasionally send product updates or new feature announcements. You can opt out via the "Unsubscribe" link in any email.
          </Typography>
          <Typography>
            <strong>11.3 Enterprise Communication:</strong> Enterprise sales inquiries (RFP submissions) will receive follow up emails from our sales team. You can request removal from our sales list at any time.
          </Typography>

          <Typography variant="h4">12. Data Breach Notification</Typography>
          <Typography>
            In the unlikely event of a data breach affecting your personal information, we will:
          </Typography>
          <ul>
            <li>Notify affected users within 72 hours (GDPR requirement)</li>
            <li>Provide details of what data was compromised</li>
            <li>Outline steps we are taking to resolve the breach</li>
            <li>Recommend actions you should take (e.g., change password)</li>
          </ul>

          <Typography variant="h4">13. Changes to This Privacy Policy</Typography>
          <Typography>
            We may update this Privacy Policy to reflect changes in our practices or legal requirements. Material changes will be communicated via email or in app notification at least 30 days before taking effect.
          </Typography>
          <Typography>
            <strong>Version History:</strong>
          </Typography>
          <ul>
            <li>Version 2.0 (January 24, 2026): Added Business Intelligence provisions, API data handling, automated report delivery</li>
            <li>Version 1.0 (Initial): Individual user privacy policy</li>
          </ul>

          <Typography variant="h4">14. Contact Us</Typography>
          <Typography>
            For privacy questions, data subject requests, or to report a concern, contact us at:
          </Typography>
          <Typography>
            <strong>Data Controller:</strong> Deo Media Limited (trading as Prodculator)<br />
            <strong>Registered Address:</strong> Springhead Road, Northfleet, Kent, DA11 8HN, United Kingdom<br />
            <strong>Privacy Contact:</strong> privacyprod@deomedia.net<br />
            <strong>General Support:</strong> support@prodculator.com
          </Typography>

          <Typography variant="h4">15. Supervisory Authority</Typography>
          <Typography>
            If you are in the EU/UK and believe we have not addressed your privacy concerns adequately, you have the right to lodge a complaint with your local data protection authority:
          </Typography>
          <ul>
            <li><strong>UK:</strong> Information Commissioner's Office (ICO) <Link href="https://ico.org.uk" target="_blank" rel="noopener noreferrer" sx={{ color: t.gold }}>ico.org.uk</Link></li>
            <li><strong>EU:</strong> Your national data protection authority</li>
          </ul>

          <Typography variant="h4">16. Legal Basis for Processing (GDPR)</Typography>
          <Typography>
            We process your personal data under the following legal bases:
          </Typography>
          <ul>
            <li><strong>Contract:</strong> Processing is necessary to fulfill our contract with you (service delivery, billing)</li>
            <li><strong>Legitimate Interest:</strong> Fraud prevention, security monitoring, product improvement (anonymized data)</li>
            <li><strong>Consent:</strong> Marketing communications (you can withdraw consent at any time)</li>
            <li><strong>Legal Obligation:</strong> Compliance with tax laws, court orders, regulatory requirements</li>
          </ul>

          <Box sx={{ mt: 6, pt: 4, borderTop: `1px solid ${t.border}` }}>
            <Typography variant="body2" sx={{ color: t.textSecondary }}>
              <strong>Version:</strong> 2.0 (Business Intelligence Updated)<br />
              <strong>Effective Date:</strong> January 24, 2026<br />
              <strong>GDPR Compliant:</strong> Yes<br />
              <strong>CCPA Compliant:</strong> Yes<br />
              <strong>Last Reviewed:</strong> January 24, 2026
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

export function PrivacyPolicy() {
  const { mode } = useThemeMode();
  const t = tokens(mode);

  return (
    <Box sx={{ bgcolor: t.pageBg, minHeight: '100dvh' }}>
      <PageHeader />
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: t.gold }}>
          Privacy Policy
        </Typography>
        <Typography variant="body2" sx={{ color: t.textSecondary, mb: 6 }}>
          Last Updated: January 24, 2026
        </Typography>

        <Box sx={{ '& h4': { color: t.gold, fontWeight: 700, mt: 4, mb: 2 }, '& p': { color: t.textPrimary, mb: 2, lineHeight: 1.8 }, '& ul': { color: t.textPrimary, mb: 2, pl: 3 }, '& li': { mb: 1 } }}>

          <Typography variant="h4">1. Introduction</Typography>
          <Typography>
            Prodculator (operated by Deo Media Limited) (\"we\", \"us\", \"our\") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, store, and protect your personal information when you use our Platform, including both individual subscriptions and Business Intelligence solutions for organisations.
          </Typography>
          <Typography>
            <strong>Important:</strong> Prodculator is NOT designed for collecting personally identifiable information (PII) or securing highly sensitive personal data. This Platform is intended for professional film production intelligence only.
          </Typography>

          <Typography variant="h4">2. Information We Collect</Typography>
          
          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            2.1 Individual Users
          </Typography>
          <Typography>
            <strong>Account Information:</strong>
          </Typography>
          <ul>
            <li>Name, email address, password (hashed)</li>
            <li>Job role (Producer, Director, Studio Executive, etc.)</li>
            <li>Payment information (processed by Stripe; we do not store full credit card numbers)</li>
            <li>Billing currency (USD or GBP)</li>
            <li>Subscription plan and billing history</li>
          </ul>
          <Typography>
            <strong>Usage Data:</strong>
          </Typography>
          <ul>
            <li>Scripts uploaded (stored securely and confidentially)</li>
            <li>Reports generated (metadata: date, territories analyzed, report type)</li>
            <li>Feature usage (which tools you use, frequency)</li>
            <li>Comparison tool usage (territories selected, parameters used, number of comparisons)</li>
            <li>What if calculator usage (budget ranges, scenario parameters, saved calculations)</li>
            <li>Session data (login times, IP addresses, browser type)</li>
            <li>Engagement features (Territory Watchlist, Alert preferences, Festival tracking)</li>
          </ul>

          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            2.2 Business Intelligence Clients
          </Typography>
          <Typography>
            <strong>Organization Information:</strong>
          </Typography>
          <ul>
            <li>Organization name and type (Film Commission, Streamer, Equipment Rental, etc.)</li>
            <li>Contact person details (name, email, phone)</li>
            <li>Billing contact information</li>
            <li>Contract terms (MRR, currency, subscription frequency)</li>
            <li>Report recipients (email addresses for automated delivery)</li>
          </ul>
          <Typography>
            <strong>API Access Data:</strong>
          </Typography>
          <ul>
            <li>API keys (generated and encrypted)</li>
            <li>API usage logs (endpoint accessed, timestamp, response time, query parameters)</li>
            <li>Rate limit monitoring data</li>
            <li>System performance metrics (for SLA compliance)</li>
          </ul>
          <Typography>
            <strong>Report Delivery Data:</strong>
          </Typography>
          <ul>
            <li>Automated report generation timestamps</li>
            <li>Email delivery logs (sent/failed status, recipient list)</li>
            <li>Custom report templates and branding preferences</li>
          </ul>

          <Typography variant="h4">3. How We Use Your Information</Typography>
          
          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            3.1 Individual Users
          </Typography>
          <ul>
            <li><strong>Service Delivery:</strong> Process scripts, generate intelligence reports, provide location analysis</li>
            <li><strong>Account Management:</strong> Manage your subscription, billing, and account settings</li>
            <li><strong>Communication:</strong> Send transactional emails (password resets, billing confirmations, report ready notifications)</li>
            <li><strong>Feature Delivery:</strong> Enable Territory Watchlist, Incentive Rate Alerts, Festival Deadline Reminders, Grant Notifications</li>
            <li><strong>Product Improvement:</strong> Analyze usage patterns to improve features (anonymized data only)</li>
            <li><strong>Compliance:</strong> Comply with legal obligations, fraud prevention, and dispute resolution</li>
            <li><strong>Aggregate Production Intelligence (opt in only):</strong> Where, and only where, you have given your consent at the point of upload, we extract pseudonymised metadata from your script (crew size estimates, equipment requirements, production scale indicators) to create aggregate industry trend reports shown in our Production Intelligence Dashboard and shared with enterprise clients. Your script's content, title, character names, dialogue, and plot are never included. This is a secondary, optional use: if you do not consent, no metadata from your script is retained for this purpose, and you can still use the script analysis and report generation service in full. You may withdraw consent, and the metadata previously extracted from that script is deleted.</li>
          </ul>

          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            3.2 Enterprise Clients
          </Typography>
          <ul>
            <li><strong>Contract Fulfillment:</strong> Generate and deliver contracted reports on scheduled dates</li>
            <li><strong>API Access:</strong> Provide authenticated API access with usage monitoring</li>
            <li><strong>SLA Compliance:</strong> Monitor uptime, response times, and service quality</li>
            <li><strong>Billing & Invoicing:</strong> Generate invoices and track payments</li>
            <li><strong>Support & Communication:</strong> Provide enterprise support, contract management, and service updates</li>
            <li><strong>Aggregate Analytics:</strong> Create anonymized aggregate market reports (e.g., "Production trends across UK territories")</li>
          </ul>

          <Typography variant="h4">4. Data Storage & Security</Typography>
          <Typography>
            <strong>4.1 Encryption:</strong> All data is encrypted in transit (HTTPS/TLS 1.3) and at rest (AES 256).
          </Typography>
          <Typography>
            <strong>4.2 Access Controls:</strong> Strict role based access controls limit who can view your data internally.
          </Typography>
          <Typography>
            <strong>4.3 Script Confidentiality:</strong> Uploaded scripts are treated as confidential trade secrets. Generating your report requires script content to be securely transmitted to our contracted artificial intelligence service provider, which processes it solely to perform the analysis you requested (see section 5.1). Apart from that processing, we do not sell your scripts, disclose them to third parties for those parties' own independent purposes, use them for advertising, or use them to train our own AI models.
          </Typography>
          <Typography>
            <strong>4.4 API Security:</strong> API keys are hashed and encrypted. Enterprise clients receive unique keys with rate limiting and IP whitelisting (optional).
          </Typography>
          <Typography>
            <strong>4.5 Data Retention:</strong>
          </Typography>
          <ul>
            <li>Active user data: Retained for the duration of your subscription</li>
            <li>Cancelled accounts: Data deleted after 30 days (unless required for legal/tax purposes)</li>
            <li>Enterprise contracts: Data retained for the contract term + 7 years (for tax/legal compliance)</li>
            <li>API logs: Retained for 90 days for security and performance monitoring</li>
          </ul>
          <Typography>
            <strong>4.6 Production Intelligence Dashboard Pseudonymised Metadata (opt in only):</strong> This is an optional, secondary use of your data and it does not happen unless you consent to it. Consent is requested at the point of upload and is off by default. Where you have consented, we extract pseudonymised metadata (estimated crew size, camera equipment requirements, cast size indicators, production scale, budget band, format, genre, and territories under consideration) to power our Production Intelligence Dashboard, which shows aggregate industry trends (e.g., "Average crew size for action films: 85 people") and is shared with enterprise clients. Your specific script content, project title, character names, dialogue, and plot details are never included.
          </Typography>
          <Typography>
            We describe this metadata as pseudonymised rather than anonymised because it is stored against an internal reference for the script, which allows us to update or delete it later. That reference means the record could in principle be linked back to you by us, so we do not claim it is fully anonymous. It is aggregated with data from other productions before any figure is shown to an enterprise client, and privacy floors are applied so that small groups are suppressed rather than displayed.
          </Typography>
          <Typography>
            If you decline, no metadata from your script is retained for this purpose and your report is generated exactly as it otherwise would be: declining has no effect on the script analysis and report generation service, the contents of your report, or your plan. If you withdraw consent, the metadata previously extracted from that script is deleted from the aggregation pool.
          </Typography>

          <Typography variant="h4">5. Data Sharing & Third Parties</Typography>

          {/*
            TODO (legal, before any stronger AI assurance is published): the
            statements below are limited to what is verifiable from this
            repository's own code and configuration. The following contractual
            facts are NOT established anywhere in the repo and must be confirmed
            against the signed agreements before being asserted here:
              - whether Anthropic and OpenAI retain submitted prompts, and for how long;
              - whether either provider uses API inputs for model training;
              - whether a DPA is in place with either provider;
              - whether zero data retention is enabled on either account;
              - each provider's subprocessor status for personal data;
              - any express confidentiality undertaking.
            Do not soften or expand this section using the providers' public
            marketing pages. See the handover note accompanying this change.
          */}
          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            5.1 Artificial Intelligence Processing
          </Typography>
          <Typography>
            Generating a report is an AI assisted process, and it cannot be performed without sending your script to an AI provider. When you upload a script, its text is transmitted over an encrypted connection to a third party AI service provider, which analyses it and returns the structured findings we assemble into your report.
          </Typography>
          <Typography>
            Our primary provider is <strong>Anthropic</strong> (the Claude family of models). We also maintain <strong>OpenAI</strong> as an automatic failover: if Anthropic is unavailable at the moment you request a report, the same script content is sent to OpenAI instead so that your report can still be produced. Both providers therefore receive script content in the ordinary course of delivering the service.
          </Typography>
          <Typography>
            These providers act only in connection with delivering this functionality. They are given your script for the sole purpose of producing the analysis you asked for, and we do not authorise them to use it to market to you or to pursue their own unrelated purposes. This processing should not be confused with selling your script, publishing it, or exploiting it for any purpose other than generating your report.
          </Typography>
          <Typography>
            We do not store the uploaded file itself. Script text is extracted in memory to be analysed and is not written to our own file storage; what we retain is the resulting report, and, only if you have consented under section 4.6, the pseudonymised production metadata described there.
          </Typography>
          <Typography sx={{ fontStyle: 'italic' }}>
            We describe above only what we control and can verify. We do not make representations in this policy about our AI providers' internal data retention periods, their model training practices, or the specific contractual protections in place with them. If you are an enterprise customer, a film commission, or a rights holder and you need documented assurances on those points before uploading material, contact us and we will provide the current position in writing.
          </Typography>

          <Typography sx={{ fontWeight: 700, color: t.gold, mt: 3, mb: 1 }}>
            5.2 Other Service Providers
          </Typography>
          <Typography>
            We do NOT sell your personal data. We share data only in the following limited circumstances:
          </Typography>
          <ul>
            <li><strong>Payment Processors:</strong> Stripe (for payment processing)</li>
            <li><strong>Email Service:</strong> Brevo/AWS SES (for transactional emails and automated Business Intelligence report delivery)</li>
            <li><strong>AI Processing:</strong> Anthropic (primary) and OpenAI (failover), which receive uploaded script content solely to generate the report you requested, as described in section 5.1</li>
            <li><strong>Cloud Infrastructure:</strong> AWS/Google Cloud (for hosting and data storage)</li>
            <li><strong>Analytics:</strong> Google Analytics (anonymized usage data only; no PII)</li>
            <li><strong>Legal Requirements:</strong> When required by law, court order, or to protect our rights</li>
          </ul>
          <Typography>
            <strong>Third Party Data Sources:</strong> We integrate with government APIs and film commission databases to provide incentive data. These integrations do NOT share your personal information or uploaded scripts.
          </Typography>

          <Typography variant="h4">6. Enterprise Specific Privacy Terms</Typography>
          <Typography>
            <strong>6.1 Data Processing Agreements (DPAs):</strong> Enterprise clients may request a DPA for GDPR compliance at no additional cost.
          </Typography>
          <Typography>
            <strong>6.2 Data Ownership:</strong> Enterprise clients retain ownership of any proprietary data they provide. We license production data to enterprise clients under individual contracts.
          </Typography>
          <Typography>
            <strong>6.3 Aggregate Data:</strong> We may create anonymized, aggregate reports (e.g., "50% of productions in Q1 2026 filmed in Canada") for distribution to multiple enterprise clients. These reports contain NO identifiable information about individual productions or clients.
          </Typography>
          <Typography>
            <strong>6.4 API Data Usage:</strong> API query data (e.g., "Which territories did Client X query?") is logged for performance monitoring and security but is NOT shared with other clients.
          </Typography>
          <Typography>
            <strong>6.5 Report Recipient Privacy:</strong> Email addresses on enterprise report distribution lists are used solely for delivering contracted reports. We do not use these addresses for marketing.
          </Typography>

          <Typography variant="h4">7. Your Privacy Rights (GDPR & CCPA)</Typography>
          <Typography>
            If you are in the EU/UK (GDPR) or California (CCPA), you have the following rights:
          </Typography>
          <ul>
            <li><strong>Access:</strong> Request a copy of your personal data</li>
            <li><strong>Correction:</strong> Update inaccurate or incomplete data</li>
            <li><strong>Deletion:</strong> Request deletion of your data (subject to legal retention requirements)</li>
            <li><strong>Portability:</strong> Receive your data in a machine readable format</li>
            <li><strong>Objection:</strong> Object to certain processing activities (e.g., marketing emails)</li>
            <li><strong>Restriction:</strong> Request restriction of processing in certain circumstances</li>
            <li><strong>Withdrawal of Consent:</strong> Withdraw consent at any time (does not affect prior processing)</li>
          </ul>
          <Typography>
            To exercise these rights, email us at <strong>privacyprod@deomedia.net</strong> with your request. We will respond within 30 days.
          </Typography>

          <Typography variant="h4">8. Cookies & Tracking</Typography>
          <Typography>
            We use essential cookies for authentication and session management. We do NOT use invasive tracking or advertising cookies.
          </Typography>
          <ul>
            <li><strong>Essential Cookies:</strong> Session tokens, authentication (required for service functionality)</li>
            <li><strong>Analytics Cookies:</strong> Google Analytics (anonymized, no PII) you can opt out via browser settings</li>
            <li><strong>No Third Party Ads:</strong> We do not serve third party advertising or use advertising trackers</li>
          </ul>

          <Typography variant="h4">9. International Data Transfers</Typography>
          <Typography>
            <strong>9.1 Data Hosting:</strong> Data is hosted on secure servers in the EU (for European customers) and US (for North American customers).
          </Typography>
          <Typography>
            <strong>9.2 Cross Border Transfers:</strong> If you are outside these regions, your data may be transferred to and processed in the EU or US under Standard Contractual Clauses (SCCs) approved by the European Commission.
          </Typography>
          <Typography>
            <strong>9.3 Enterprise Clients:</strong> We can accommodate data residency requirements (e.g., "Data must stay in UK") for enterprise contracts upon request.
          </Typography>

          <Typography variant="h4">10. Children's Privacy</Typography>
          <Typography>
            The Platform is not intended for individuals under 18 years old. We do not knowingly collect data from minors. If we discover we have collected data from a minor, we will delete it immediately.
          </Typography>

          <Typography variant="h4">11. Marketing Communications</Typography>
          <Typography>
            <strong>11.1 Transactional Emails:</strong> We send transactional emails (password resets, billing confirmations, report delivery) as necessary for service delivery. You cannot opt out of these.
          </Typography>
          <Typography>
            <strong>11.2 Product Updates:</strong> We may occasionally send product updates or new feature announcements. You can opt out via the "Unsubscribe" link in any email.
          </Typography>
          <Typography>
            <strong>11.3 Enterprise Communication:</strong> Enterprise sales inquiries (RFP submissions) will receive follow up emails from our sales team. You can request removal from our sales list at any time.
          </Typography>

          <Typography variant="h4">12. Data Breach Notification</Typography>
          <Typography>
            In the unlikely event of a data breach affecting your personal information, we will:
          </Typography>
          <ul>
            <li>Notify affected users within 72 hours (GDPR requirement)</li>
            <li>Provide details of what data was compromised</li>
            <li>Outline steps we are taking to resolve the breach</li>
            <li>Recommend actions you should take (e.g., change password)</li>
          </ul>

          <Typography variant="h4">13. Changes to This Privacy Policy</Typography>
          <Typography>
            We may update this Privacy Policy to reflect changes in our practices or legal requirements. Material changes will be communicated via email or in app notification at least 30 days before taking effect.
          </Typography>
          <Typography>
            <strong>Version History:</strong>
          </Typography>
          <ul>
            <li>Version 2.0 (January 24, 2026): Added Business Intelligence provisions, API data handling, automated report delivery</li>
            <li>Version 1.0 (Initial): Individual user privacy policy</li>
          </ul>

          <Typography variant="h4">14. Contact Us</Typography>
          <Typography>
            For privacy questions, data subject requests, or to report a concern, contact us at:
          </Typography>
          <Typography>
            <strong>Data Controller:</strong> Deo Media Limited (trading as Prodculator)<br />
            <strong>Registered Address:</strong> Springhead Road, Northfleet, Kent, DA11 8HN, United Kingdom<br />
            <strong>Privacy Contact:</strong> privacyprod@deomedia.net<br />
            <strong>General Support:</strong> support@prodculator.com
          </Typography>

          <Typography variant="h4">15. Supervisory Authority</Typography>
          <Typography>
            If you are in the EU/UK and believe we have not addressed your privacy concerns adequately, you have the right to lodge a complaint with your local data protection authority:
          </Typography>
          <ul>
            <li><strong>UK:</strong> Information Commissioner's Office (ICO) <Link href="https://ico.org.uk" target="_blank" rel="noopener noreferrer" sx={{ color: t.gold }}>ico.org.uk</Link></li>
            <li><strong>EU:</strong> Your national data protection authority</li>
          </ul>

          <Typography variant="h4">16. Legal Basis for Processing (GDPR)</Typography>
          <Typography>
            We process your personal data under the following legal bases:
          </Typography>
          <ul>
            <li><strong>Contract:</strong> Processing is necessary to fulfill our contract with you (service delivery, billing)</li>
            <li><strong>Legitimate Interest:</strong> Fraud prevention, security monitoring, product improvement (anonymized data)</li>
            <li><strong>Consent:</strong> Marketing communications (you can withdraw consent at any time)</li>
            <li><strong>Legal Obligation:</strong> Compliance with tax laws, court orders, regulatory requirements</li>
          </ul>

          <Box sx={{ mt: 6, pt: 4, borderTop: `1px solid ${t.border}` }}>
            <Typography variant="body2" sx={{ color: t.textSecondary }}>
              <strong>Version:</strong> 2.0 (Business Intelligence Updated)<br />
              <strong>Effective Date:</strong> January 24, 2026<br />
              <strong>GDPR Compliant:</strong> Yes<br />
              <strong>CCPA Compliant:</strong> Yes<br />
              <strong>Last Reviewed:</strong> January 24, 2026
            </Typography>
          </Box>
        </Box>
      </Container>

      <SiteFooter />
    </Box>
  );
}
