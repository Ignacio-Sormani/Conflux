import Big from "big.js";

//! Replace the sample rate with a real source (or a setting) before launch
export const USD_TO_ARS_RATE = 1570;

export const NATIONAL_VAT_RATE = 0.21;

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const arsCentsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function roundToCents(amount: Big.BigSource) {
  return new Big(amount).round(2, Big.roundHalfUp);
}

const usdFormatter = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 0,
});

export function usdToArs(usd: number): number {
  return Math.round(usd * USD_TO_ARS_RATE);
}

// Whole amounts without decimals ("$ 15"); any other with its two cents ("$ 22,50").
export function formatArs(ars: number): string {
  const cents = roundToCents(ars);
  return (cents.mod(1).eq(0) ? arsFormatter : arsCentsFormatter).format(cents.toNumber());
}

export function formatUsd(usd: number): string {
  return `USD ${usdFormatter.format(usd)}`;
}

export function formatUsdAsArs(usd: number): string {
  return formatArs(usdToArs(usd));
}

export function withoutNationalTaxes(amount: number): number {
  return roundToCents(new Big(amount).div(new Big(1).plus(NATIONAL_VAT_RATE))).toNumber();
}
