import { TaxSlab, TaxYearRates } from '@/types';

export interface IncomeTaxInput {
  grossIncome: number;
  isSalaried: boolean;
  ageGroup: 'under60' | '60to80' | 'over80';
  deductionsOld: number; // 80C, 80D, HRA, NPS, etc.
  npsEmployerNew: number; // 80CCD(2) allowed in New Regime
}

export interface RegimeResult {
  grossIncome: number;
  standardDeduction: number;
  otherDeductions: number;
  taxableIncome: number;
  slabTax: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
}

export interface IncomeTaxComparison {
  newRegime: RegimeResult;
  oldRegime: RegimeResult;
  recommended: 'new' | 'old' | 'equal';
  savings: number;
}

function computeSlabTax(taxableIncome: number, slabs: TaxSlab[]): number {
  if (taxableIncome <= 0) return 0;
  let tax = 0;
  let prevLimit = 0;

  for (const slab of slabs) {
    const upper = slab.upto === null ? Infinity : slab.upto;
    if (taxableIncome > prevLimit) {
      const taxableInBand = Math.min(taxableIncome, upper) - prevLimit;
      tax += (taxableInBand * slab.rate) / 100;
    }
    prevLimit = upper;
    if (taxableIncome <= upper) break;
  }

  return tax;
}

function computeSurcharge(taxAfterRebate: number, taxableIncome: number, isNew: boolean): number {
  if (taxableIncome <= 5000000) return 0;
  let rate = 0;
  if (taxableIncome > 50000000) rate = isNew ? 25 : 37;
  else if (taxableIncome > 20000000) rate = 25;
  else if (taxableIncome > 10000000) rate = 15;
  else if (taxableIncome > 5000000) rate = 10;
  return (taxAfterRebate * rate) / 100;
}

export function calculateIncomeTax(
  input: IncomeTaxInput,
  rates: TaxYearRates
): IncomeTaxComparison {
  const gross = Math.max(0, input.grossIncome || 0);

  // --- NEW REGIME ---
  const newStd = input.isSalaried ? rates.new_regime_std_deduction : 0;
  const newOther = Math.max(0, input.npsEmployerNew || 0);
  const newTaxable = Math.max(0, gross - newStd - newOther);
  const newSlabTax = computeSlabTax(newTaxable, rates.new_regime_slabs);

  let newRebate = 0;
  let newTaxAfterRebate = newSlabTax;
  if (newTaxable <= rates.new_regime_rebate_limit) {
    newRebate = newSlabTax;
    newTaxAfterRebate = 0;
  } else {
    // Marginal relief above rebate limit
    const excessIncome = newTaxable - rates.new_regime_rebate_limit;
    if (newSlabTax > excessIncome) {
      newRebate = newSlabTax - excessIncome;
      newTaxAfterRebate = excessIncome;
    }
  }

  const newSurcharge = computeSurcharge(newTaxAfterRebate, newTaxable, true);
  const newCess = ((newTaxAfterRebate + newSurcharge) * rates.cess_percent) / 100;
  const newTotal = Math.round(newTaxAfterRebate + newSurcharge + newCess);

  // --- OLD REGIME ---
  const oldSlabs =
    input.ageGroup === 'over80'
      ? rates.old_regime_super_senior_slabs
      : input.ageGroup === '60to80'
      ? rates.old_regime_senior_slabs
      : rates.old_regime_slabs;

  const oldStd = input.isSalaried ? rates.old_regime_std_deduction : 0;
  const oldOther = Math.max(0, input.deductionsOld || 0);
  const oldTaxable = Math.max(0, gross - oldStd - oldOther);
  const oldSlabTax = computeSlabTax(oldTaxable, oldSlabs);

  let oldRebate = 0;
  let oldTaxAfterRebate = oldSlabTax;
  if (oldTaxable <= rates.old_regime_rebate_limit) {
    oldRebate = oldSlabTax;
    oldTaxAfterRebate = 0;
  }

  const oldSurcharge = computeSurcharge(oldTaxAfterRebate, oldTaxable, false);
  const oldCess = ((oldTaxAfterRebate + oldSurcharge) * rates.cess_percent) / 100;
  const oldTotal = Math.round(oldTaxAfterRebate + oldSurcharge + oldCess);

  const newRegime: RegimeResult = {
    grossIncome: gross,
    standardDeduction: newStd,
    otherDeductions: newOther,
    taxableIncome: newTaxable,
    slabTax: Math.round(newSlabTax),
    rebate87A: Math.round(newRebate),
    taxAfterRebate: Math.round(newTaxAfterRebate),
    surcharge: Math.round(newSurcharge),
    cess: Math.round(newCess),
    totalTax: newTotal,
    effectiveRate: gross > 0 ? Number(((newTotal / gross) * 100).toFixed(2)) : 0,
  };

  const oldRegime: RegimeResult = {
    grossIncome: gross,
    standardDeduction: oldStd,
    otherDeductions: oldOther,
    taxableIncome: oldTaxable,
    slabTax: Math.round(oldSlabTax),
    rebate87A: Math.round(oldRebate),
    taxAfterRebate: Math.round(oldTaxAfterRebate),
    surcharge: Math.round(oldSurcharge),
    cess: Math.round(oldCess),
    totalTax: oldTotal,
    effectiveRate: gross > 0 ? Number(((oldTotal / gross) * 100).toFixed(2)) : 0,
  };

  let recommended: 'new' | 'old' | 'equal' = 'equal';
  if (newTotal < oldTotal) recommended = 'new';
  else if (oldTotal < newTotal) recommended = 'old';

  return {
    newRegime,
    oldRegime,
    recommended,
    savings: Math.abs(oldTotal - newTotal),
  };
}
