import { SITE } from "@/lib/site";

export type DeliveryArea = "phnom_penh" | "province";

export const AREA_LABEL: Record<DeliveryArea, string> = {
  phnom_penh: "Phnom Penh",
  province: "Province",
};

// Change the prices here (in cents): $2.00 in Phnom Penh, $2.50 in the provinces.
const FEE_CENTS: Record<DeliveryArea, number> = {
  phnom_penh: 200,
  province: 250,
};

/** Delivery fee in cents. Free once the tea subtotal reaches the free-shipping amount set in lib/site. */
export function deliveryFeeCents(area: DeliveryArea, subtotalCents: number): number {
  return subtotalCents >= SITE.freeShippingAboveUSD * 100 ? 0 : FEE_CENTS[area];
}