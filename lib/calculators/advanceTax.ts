export interface AdvanceTaxInput {
  yearKey: string;
  expectedTax: number;
  tdsTcs: number;
  isPresumptive: boolean;
  isSeniorNoBusiness: boolean;
  paidJun: number;
  paidSep: number;
  paidDec: number;
  paidMar: number;
  monthsAfterMarch: number;
}

export interface AdvanceTaxInstalment {
  label: string;
  dueDate: string;
  cumulativePercent: number;
  cumulativeRequired: number;
  incrementalDue: number;
  cumulativePaid: number;
  shortfall: number;
  interest234C: number;
}

export interface AdvanceTaxResult {
  netAdvanceTax: number;
  isExempt: boolean;
  exemptReason?: string;
  instalments: AdvanceTaxInstalment[];
  totalInterest234C: number;
  interest234B: number;
  totalInterest: number;
  totalPaidByMarch: number;
  balancePayable: number;
}

function roundDown100(val: number): number {
  if (val <= 0) return 0;
  return Math.floor(val / 100) * 100;
}

export function calculateAdvanceTax(
  input: AdvanceTaxInput,
  threshold = 10000
): AdvanceTaxResult {
  const expected = Math.max(0, input.expectedTax || 0);
  const tds = Math.max(0, input.tdsTcs || 0);
  const netAdvanceTax = Math.max(0, expected - tds);

  const startYear = parseInt((input.yearKey || '2026-27').split('-')[0], 10) || 2026;
  const endYear = startYear + 1;

  if (input.isSeniorNoBusiness) {
    return {
      netAdvanceTax,
      isExempt: true,
      exemptReason: 'Resident senior citizens (60+) with no business or professional income are exempt from paying advance tax.',
      instalments: [],
      totalInterest234C: 0,
      interest234B: 0,
      totalInterest: 0,
      totalPaidByMarch: 0,
      balancePayable: netAdvanceTax,
    };
  }

  if (netAdvanceTax < threshold) {
    return {
      netAdvanceTax,
      isExempt: true,
      exemptReason: `No advance tax is due because your tax after TDS/TCS is below ₹${threshold.toLocaleString('en-IN')}.`,
      instalments: [],
      totalInterest234C: 0,
      interest234B: 0,
      totalInterest: 0,
      totalPaidByMarch: 0,
      balancePayable: netAdvanceTax,
    };
  }

  const pJun = Math.max(0, input.paidJun || 0);
  const pSep = Math.max(0, input.paidSep || 0);
  const pDec = Math.max(0, input.paidDec || 0);
  const pMar = Math.max(0, input.paidMar || 0);

  let instalments: AdvanceTaxInstalment[] = [];

  if (input.isPresumptive) {
    const cumPaid = pJun + pSep + pDec + pMar;
    const shortfall = Math.max(0, netAdvanceTax - cumPaid);
    const interest = roundDown100(shortfall) * 0.01 * 1;
    instalments = [
      {
        label: 'Single Instalment (Sec 44AD/44ADA)',
        dueDate: `15 March ${endYear}`,
        cumulativePercent: 100,
        cumulativeRequired: Math.round(netAdvanceTax),
        incrementalDue: Math.round(netAdvanceTax),
        cumulativePaid: Math.round(cumPaid),
        shortfall: Math.round(shortfall),
        interest234C: Math.round(interest),
      },
    ];
  } else {
    const cumJun = pJun;
    const cumSep = pJun + pSep;
    const cumDec = cumSep + pDec;
    const cumMar = cumDec + pMar;

    const reqJun = netAdvanceTax * 0.15;
    const reqSep = netAdvanceTax * 0.45;
    const reqDec = netAdvanceTax * 0.75;
    const reqMar = netAdvanceTax * 1.0;

    // Safe-harbour: 12% for June, 36% for September
    const shortJun = cumJun >= netAdvanceTax * 0.12 ? 0 : Math.max(0, reqJun - cumJun);
    const shortSep = cumSep >= netAdvanceTax * 0.36 ? 0 : Math.max(0, reqSep - cumSep);
    const shortDec = Math.max(0, reqDec - cumDec);
    const shortMar = Math.max(0, reqMar - cumMar);

    const intJun = roundDown100(shortJun) * 0.01 * 3;
    const intSep = roundDown100(shortSep) * 0.01 * 3;
    const intDec = roundDown100(shortDec) * 0.01 * 3;
    const intMar = roundDown100(shortMar) * 0.01 * 1;

    instalments = [
      {
        label: '1st Instalment (15%)',
        dueDate: `15 June ${startYear}`,
        cumulativePercent: 15,
        cumulativeRequired: Math.round(reqJun),
        incrementalDue: Math.round(reqJun),
        cumulativePaid: Math.round(cumJun),
        shortfall: Math.round(shortJun),
        interest234C: Math.round(intJun),
      },
      {
        label: '2nd Instalment (45%)',
        dueDate: `15 September ${startYear}`,
        cumulativePercent: 45,
        cumulativeRequired: Math.round(reqSep),
        incrementalDue: Math.round(reqSep - reqJun),
        cumulativePaid: Math.round(cumSep),
        shortfall: Math.round(shortSep),
        interest234C: Math.round(intSep),
      },
      {
        label: '3rd Instalment (75%)',
        dueDate: `15 December ${startYear}`,
        cumulativePercent: 75,
        cumulativeRequired: Math.round(reqDec),
        incrementalDue: Math.round(reqDec - reqSep),
        cumulativePaid: Math.round(cumDec),
        shortfall: Math.round(shortDec),
        interest234C: Math.round(intDec),
      },
      {
        label: '4th Instalment (100%)',
        dueDate: `15 March ${endYear}`,
        cumulativePercent: 100,
        cumulativeRequired: Math.round(reqMar),
        incrementalDue: Math.round(reqMar - reqDec),
        cumulativePaid: Math.round(cumMar),
        shortfall: Math.round(shortMar),
        interest234C: Math.round(intMar),
      },
    ];
  }

  const totalPaidByMarch = pJun + pSep + pDec + pMar;
  const totalInterest234C = instalments.reduce((acc, i) => acc + i.interest234C, 0);

  // Sec 234B: if advance tax paid by 31 March is less than 90% of net advance tax
  let interest234B = 0;
  const months = Math.max(0, Math.floor(input.monthsAfterMarch || 0));
  if (totalPaidByMarch < netAdvanceTax * 0.9 && months > 0) {
    const shortfall234B = Math.max(0, netAdvanceTax - totalPaidByMarch);
    interest234B = Math.round(roundDown100(shortfall234B) * 0.01 * months);
  }

  return {
    netAdvanceTax: Math.round(netAdvanceTax),
    isExempt: false,
    instalments,
    totalInterest234C,
    interest234B,
    totalInterest: totalInterest234C + interest234B,
    totalPaidByMarch: Math.round(totalPaidByMarch),
    balancePayable: Math.max(0, Math.round(netAdvanceTax - totalPaidByMarch)),
  };
}
