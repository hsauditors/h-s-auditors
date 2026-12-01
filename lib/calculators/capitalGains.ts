import { TaxYearRates } from '@/types';

export interface CapitalGainsInput {
  assetType: 'equity' | 'property_other';
  holdingTerm: 'short' | 'long';
  saleValue: number;
  purchaseValue: number;
  transferExpenses: number;
  slabRateForOtherStcg: number; // e.g. 20 or 30
}

export interface CapitalGainsResult {
  grossGain: number;
  exemptionApplied: number;
  taxableGain: number;
  taxRatePercent: number;
  baseTax: number;
  cess: number;
  totalTax: number;
  netProceedsAfterTax: number;
}

export function calculateCapitalGains(
  input: CapitalGainsInput,
  rates: TaxYearRates
): CapitalGainsResult {
  const sale = Math.max(0, input.saleValue || 0);
  const purchase = Math.max(0, input.purchaseValue || 0);
  const expenses = Math.max(0, input.transferExpenses || 0);

  const grossGain = Math.max(0, sale - purchase - expenses);

  let taxRatePercent = 0;
  let exemptionApplied = 0;

  if (input.assetType === 'equity') {
    if (input.holdingTerm === 'short') {
      taxRatePercent = rates.stcg_equity_rate;
    } else {
      taxRatePercent = rates.ltcg_equity_rate;
      exemptionApplied = Math.min(grossGain, rates.ltcg_equity_exemption);
    }
  } else {
    if (input.holdingTerm === 'short') {
      taxRatePercent = Math.max(0, input.slabRateForOtherStcg || 30);
    } else {
      taxRatePercent = rates.ltcg_other_rate;
    }
  }

  const taxableGain = Math.max(0, grossGain - exemptionApplied);
  const baseTax = (taxableGain * taxRatePercent) / 100;
  const cess = (baseTax * rates.cess_percent) / 100;
  const totalTax = Math.round(baseTax + cess);

  return {
    grossGain: Math.round(grossGain),
    exemptionApplied: Math.round(exemptionApplied),
    taxableGain: Math.round(taxableGain),
    taxRatePercent,
    baseTax: Math.round(baseTax),
    cess: Math.round(cess),
    totalTax,
    netProceedsAfterTax: Math.max(0, Math.round(sale - expenses - totalTax)),
  };
}
