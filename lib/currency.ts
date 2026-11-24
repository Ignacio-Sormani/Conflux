//! Replace the sample rate with a real source (or a setting) before launch
export const USD_TO_ARS_RATE = 1570;

export const NATIONAL_VAT_RATE = 0.21;

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const usdFormatter = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 0,
});

export function usdToArs(usd: number): number {
  return Math.round(usd * USD_TO_ARS_RATE);
}

export function formatArs(ars: number): string {
  return arsFormatter.format(ars);
}

export function formatUsd(usd: number): string {
  return `USD ${usdFormatter.format(usd)}`;
}

export function formatUsdAsArs(usd: number): string {
  return formatArs(usdToArs(usd));
}

export function withoutNationalTaxes(amount: number): number {
  return amount / (1 + NATIONAL_VAT_RATE);
}
