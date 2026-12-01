export interface GstInput {
  amount: number;
  ratePercent: number;
  mode: 'exclusive' | 'inclusive';
  supplyType: 'intra' | 'inter';
}

export interface GstResult {
  baseAmount: number;
  totalGst: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalAmount: number;
}

export function calculateGst(input: GstInput): GstResult {
  const amt = Math.max(0, input.amount || 0);
  const rate = Math.max(0, input.ratePercent || 0);

  let baseAmount = 0;
  let totalGst = 0;
  let totalAmount = 0;

  if (input.mode === 'exclusive') {
    baseAmount = amt;
    totalGst = (amt * rate) / 100;
    totalAmount = baseAmount + totalGst;
  } else {
    totalAmount = amt;
    baseAmount = rate > 0 ? amt / (1 + rate / 100) : amt;
    totalGst = totalAmount - baseAmount;
  }

  const cgst = input.supplyType === 'intra' ? totalGst / 2 : 0;
  const sgst = input.supplyType === 'intra' ? totalGst / 2 : 0;
  const igst = input.supplyType === 'inter' ? totalGst : 0;

  return {
    baseAmount: Math.round(baseAmount),
    totalGst: Math.round(totalGst),
    cgst: Math.round(cgst),
    sgst: Math.round(sgst),
    igst: Math.round(igst),
    totalAmount: Math.round(totalAmount),
  };
}
