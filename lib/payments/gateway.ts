import Big from "big.js";

//! Mercado Pago mock: createCheckout returns the simulated checkout instead of a real payment preference,
//! which carries the total, the commission as the marketplace fee and the token of the administration's
//! linked account, so the gateway splits the payment. The real gateway also reports each result to an
//! own route that verifies its signature.

export interface CheckoutOrder {
  bookingId: string;
  amount: number;
  commission: number;
}

export interface GatewayPaymentResult {
  paymentMethod: string;
  reference: string;
}

export const TEST_PAYMENT_METHODS = [
  { id: "credit", name: "Tarjeta de crédito", detail: "Visa terminada en 4242" },
  { id: "debit", name: "Tarjeta de débito", detail: "Mastercard terminada en 5454" },
  { id: "account", name: "Dinero en cuenta", detail: "Saldo disponible" },
] as const;

export type TestPaymentMethodId = (typeof TEST_PAYMENT_METHODS)[number]["id"];

export const INSTALLMENT_COUNTS = [1, 3, 6] as const;

export function createCheckout(order: CheckoutOrder): string {
  return `/checkout/${order.bookingId}`;
}

// Interest-free installments, as the simulation offers them.
export function installmentOptions(amount: number) {
  return INSTALLMENT_COUNTS.map((count) => ({
    count,
    amount: new Big(amount).div(count).round(2, Big.roundHalfUp).toNumber(),
  }));
}

// The payment method as the gateway reports it, stored with the payment.
export function paymentMethodLabel(methodId: TestPaymentMethodId, installments: number): string {
  if (methodId === "credit") return `Visa terminada en 4242, ${installments} ${installments === 1 ? "cuota" : "cuotas"}`;
  if (methodId === "debit") return "Mastercard terminada en 5454, débito";
  return "Dinero en cuenta de Mercado Pago";
}
