import type { Pack, Service } from "@/lib/mocks/types";

export const PLATFORM_COMMISSION_RATE = 0.15;

export interface BookingBreakdown {
  basePriceUsd: number;
  servicesSubtotalUsd: number;
  commissionUsd: number;
  totalUsd: number;
  finalSpacePriceUsd: number;
  finalServicesUsd: number;
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getPackPriceUsd(pack: Pack, services: Service[]): number {
  const servicesTotal = pack.serviceIds.reduce((sum, serviceId) => {
    const service = services.find((s) => s.id === serviceId);
    return sum + (service?.priceUsd ?? 0);
  }, 0);
  return roundCents(servicesTotal * (1 - pack.discount));
}

export function getFinalPriceUsd(priceUsd: number): number {
  return roundCents(priceUsd * (1 + PLATFORM_COMMISSION_RATE));
}

export function computeBookingBreakdown(input: {
  basePriceUsd: number;
  selectedServices: Service[];
  selectedPacks: Pack[];
  allServices: Service[];
}): BookingBreakdown {
  const servicesSubtotalUsd = roundCents(
    input.selectedServices.reduce((sum, s) => sum + s.priceUsd, 0) +
      input.selectedPacks.reduce(
        (sum, p) => sum + getPackPriceUsd(p, input.allServices),
        0
      )
  );
  const commissionUsd = roundCents(
    (input.basePriceUsd + servicesSubtotalUsd) * PLATFORM_COMMISSION_RATE
  );

  const totalUsd = roundCents(input.basePriceUsd + servicesSubtotalUsd + commissionUsd);
  const finalSpacePriceUsd = getFinalPriceUsd(input.basePriceUsd);

  return {
    basePriceUsd: input.basePriceUsd,
    servicesSubtotalUsd,
    commissionUsd,
    totalUsd,
    finalSpacePriceUsd,
    // Derived from the total so both client lines always add up to it.
    finalServicesUsd: roundCents(totalUsd - finalSpacePriceUsd),
  };
}
