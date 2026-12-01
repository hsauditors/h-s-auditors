export interface GratuityInput {
  monthlyBasicPlusDa: number;
  yearsOfService: number;
  monthsExtra: number;
  isCoveredUnderAct: boolean;
}

export interface GratuityResult {
  countedYears: number;
  gratuityAmount: number;
  exemptGratuity: number;
  taxableGratuity: number;
}

export function calculateGratuity(
  input: GratuityInput,
  exemptLimit = 2000000
): GratuityResult {
  const salary = Math.max(0, input.monthlyBasicPlusDa || 0);
  const years = Math.max(0, Math.floor(input.yearsOfService || 0));
  const months = Math.max(0, Math.floor(input.monthsExtra || 0));

  const countedYears = input.isCoveredUnderAct
    ? months >= 6
      ? years + 1
      : years
    : years;

  const divisor = input.isCoveredUnderAct ? 26 : 30;
  const gratuityAmount = Math.round((15 / divisor) * salary * countedYears);
  const exemptGratuity = Math.min(gratuityAmount, exemptLimit);
  const taxableGratuity = Math.max(0, gratuityAmount - exemptGratuity);

  return {
    countedYears,
    gratuityAmount,
    exemptGratuity,
    taxableGratuity,
  };
}
