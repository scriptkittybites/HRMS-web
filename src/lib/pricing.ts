export const VAT_RATE = 0.15;

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateStayBreakdown(
  baseRate: number,
  discountPercent: number,
  nights: number
) {
  const safeNights = Math.max(1, Math.floor(nights));
  const discountedNightly = Number(
    (baseRate * (1 - discountPercent / 100)).toFixed(2)
  );
  const subtotal = Number((discountedNightly * safeNights).toFixed(2));
  const vatAmount = Number((subtotal * VAT_RATE).toFixed(2));
  const totalAmount = Number((subtotal + vatAmount).toFixed(2));

  return {
    nights: safeNights,
    baseRate,
    discountPercent,
    discountedNightly,
    subtotal,
    vatAmount,
    totalAmount,
  };
}
