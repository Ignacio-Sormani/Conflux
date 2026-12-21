import Big from "big.js";
import type { ServiceComponentDocument } from "@/models";

export const PLATFORM_COMMISSION_RATE = 0.15;

export interface BookingBreakdown {
  spacePrice: number;
  servicesPrice: number;
  commission: number;
  totalAmount: number;
}

function roundToCents(amount: Big) {
  return amount.round(2, Big.roundHalfUp).toNumber();
}

export function applyCharge(price: number | Big) {
  return roundToCents(new Big(price).times(1 + PLATFORM_COMMISSION_RATE));
}

export function calculateBookingTotal(
  basePrice: number,
  components: Pick<ServiceComponentDocument, "_id" | "calculatePrice">[]
) {
  let servicesSubtotal = new Big(0);
  for (const component of components) {
    servicesSubtotal = servicesSubtotal.plus(component.calculatePrice());
  }

  // The total is the sum of the two rounded parts, so the administration
  // receives exactly the booking price and the platform the commission.
  const bookingPrice = roundToCents(servicesSubtotal.plus(basePrice));
  const commission = roundToCents(new Big(bookingPrice).times(PLATFORM_COMMISSION_RATE));
  const totalAmount = new Big(bookingPrice).plus(commission).toNumber();

  return {
    ...buildBreakdown(totalAmount, commission, applyCharge(basePrice)),
    bookingPrice,
    items: components.map((component) => ({
      componentId: component._id.toString(),
      price: applyCharge(component.calculatePrice()),
    })),
  };
}

export function buildBreakdown(
  totalAmount: number,
  commission: number,
  spacePrice: number
): BookingBreakdown {
  return {
    spacePrice,
    servicesPrice: new Big(totalAmount).minus(spacePrice).toNumber(),
    commission,
    totalAmount,
  };
}
