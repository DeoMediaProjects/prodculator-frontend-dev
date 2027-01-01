/**
 * What-If Calculator Service
 * Calls POST /api/calculator/scenario to compute territory comparisons.
 */

import { apiClient } from './api';

// ── Request ────────────────────────────────────────────────────────────────────

export interface ScenarioRequest {
  budget_amount: number;
  budget_currency: string;
  vfx_pct: number;
  production_format: string | null;
  production_priority: 'incentive' | 'full' | 'location';
  territories?: string[] | null;
  baseline?: 'GB' | 'US';
  calculation_mode?: 'planning' | 'statutory';
  statutory_scenarios?: StatutoryScenarioInput[];
}

export interface StatutoryScenarioInput {
  territory: string;
  programme_id: string;
  calculation_inputs: {
    input_key: string;
    amount: number;
    currency: string;
    input_status: 'planning_assumption';
    input_source: 'user_entered';
  }[];
}

// ── Response ───────────────────────────────────────────────────────────────────

export interface TerritoryScenario {
  territory: string;
  iso: string | null;
  programme: string;
  programme_id?: string | null;
  calculation_status?: 'planning_estimate' | 'statutory_inputs_used' | 'not_assessed';
  calculation_note?: string | null;
  statutory_questions?: Record<string, string>;
  rate_display: string;
  rate_gross: number | null;
  rate_net: number | null;
  rate_type: string | null;
  estimated_rebate: number | null;
  estimated_rebate_display: string;
  qualifying_spend: number | null;
  qualifying_spend_display: string;
  qualifying_spend_pct: number | null;
  atl_deduction: number | null;
  atl_deduction_display: string | null;
  currency_advantage_score: number;
  currency_advantage_warning: string | null;
  territory_currency: string;
  fx_rate: number | null;
  fx_rate_date: string | null;
  cost_efficiency_score: number | null;
  crew_depth_score?: number | null;
  crew_depth_tier?: 'established' | 'growing' | 'emerging' | string | null;
  infrastructure_score?: number | null;
  infrastructure_tier?: 'established' | 'growing' | 'emerging' | string | null;
  net_saving: number | null;
  net_saving_display: string;
  payment_timeline: string | null;
  min_spend: string | null;
  cap: string | null;
  eligibility_note: string | null;
  programme_note: string | null;
  overall_score: number;
  vfx_uplift_rate: number | null;
  vfx_uplift_programme: string | null;
  vfx_uplift_value: number | null;
  vfx_uplift_display: string | null;
  bankability_label: 'BANKABLE' | 'VERIFY FIRST' | 'NOT BANKABLE' | string | null;
  financial_return_score: number | null;
  financial_return_verdict: 'Bankable' | 'Verify First' | 'Caution' | null;
}

export interface ScenarioResponse {
  budget_amount: number;
  budget_currency: string;
  budget_gbp: number;
  vfx_pct: number;
  production_format: string | null;
  production_priority: string;
  fx_rates_date: string | null;
  fx_note?: string | null;
  budget_currency_rates?: Record<string, number>;
  territories: TerritoryScenario[];
}

// ── API call ───────────────────────────────────────────────────────────────────

export async function computeScenario(
  request: ScenarioRequest,
): Promise<{ data: ScenarioResponse | null; error: string | null }> {
  try {
    const data = await apiClient.post<ScenarioResponse>(
      '/api/calculator/scenario',
      request,
      { auth: true },
    );
    return { data, error: null };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Scenario computation failed';
    return { data: null, error: message };
  }
}

/** Describe the exchange-rate pair without implying a monetary advantage. */
export function formatScenarioFxRate(
  territory: Pick<TerritoryScenario, 'fx_rate' | 'territory_currency'>,
  budgetCurrency: string,
): string {
  const rate = territory.fx_rate;
  if (rate == null || !Number.isFinite(rate) || rate <= 0 || !territory.territory_currency) return 'N/A';
  const formatted = new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 6 }).format(rate);
  return `1 ${budgetCurrency} = ${formatted} ${territory.territory_currency}`;
}
