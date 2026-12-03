export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  const last4 = digits.slice(-4);
  return `+91 ••••••${last4}`;
}

export function calculateGstSplit(taxableAmount: number, gstRatePercent = 18) {
  const halfRate = gstRatePercent / 2;
  const cgst = Math.round((taxableAmount * halfRate) / 100);
  const sgst = Math.round((taxableAmount * halfRate) / 100);
  const total = Math.round(taxableAmount + cgst + sgst);
  return { cgst, sgst, total };
}

export function generateStartOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}
