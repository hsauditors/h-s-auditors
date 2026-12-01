export interface HraInput {
  basicSalary: number; // annual
  da: number; // annual
  hraReceived: number; // annual
  rentPaid: number; // annual
  isMetro: boolean;
}

export interface HraResult {
  actualHra: number;
  percentOfSalary: number;
  rentMinusTenPercent: number;
  exemptHra: number;
  taxableHra: number;
}

export function calculateHra(input: HraInput): HraResult {
  const basicPlusDa = Math.max(0, (input.basicSalary || 0) + (input.da || 0));
  const actualHra = Math.max(0, input.hraReceived || 0);
  const rentPaid = Math.max(0, input.rentPaid || 0);

  const percentOfSalary = basicPlusDa * (input.isMetro ? 0.5 : 0.4);
  const rentMinusTenPercent = Math.max(0, rentPaid - basicPlusDa * 0.1);

  const exemptHra = Math.round(
    Math.min(actualHra, percentOfSalary, rentMinusTenPercent)
  );
  const taxableHra = Math.max(0, Math.round(actualHra - exemptHra));

  return {
    actualHra: Math.round(actualHra),
    percentOfSalary: Math.round(percentOfSalary),
    rentMinusTenPercent: Math.round(rentMinusTenPercent),
    exemptHra,
    taxableHra,
  };
}
