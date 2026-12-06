// First-order discount: 10% off the teas (not the delivery fee), applied automatically
// to a signed-in customer's first order. Change the percentage here.
export const FIRST_ORDER_PERCENT = 10;

export function firstOrderDiscountCents(subtotalCents: number): number {
  return Math.round((subtotalCents * FIRST_ORDER_PERCENT) / 100);
}