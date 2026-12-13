import { SlotStatus } from "@/lib/enums";
import { buildMockServiceTree, pickComponents } from "@/lib/mocks/service-tree";
import { calculateBookingTotal, type BookingBreakdown } from "@/lib/pricing/booking-pricing";
import { getSpaceById } from "@/lib/mocks/spaces";
import type { AvailabilitySlot, Pack, Service, Space } from "@/lib/mocks/types";

// Resolves the booking selection carried in the mockup URLs, so each step of
// the flow can be opened directly (and captured) without a session.

export interface BookingSelection {
  space: Space;
  slot: AvailabilitySlot;
  services: Service[];
  packs: Pack[];
  breakdown: BookingBreakdown;
}

type SearchParams = Record<string, string | string[] | undefined>;

const DEFAULT_SPACE_ID = "salon-imperial";
const DEFAULT_PACK_ID = "salon-imperial-pack-fiesta";

export const LUCIA_SLOT_ID = "salon-imperial-slot-5";
export const LUCIA_BOOKING_CREATED_AT = "2026-08-14T10:00:00-03:00";
export const LUCIA_BOOKING_PAID_AT = "2026-08-14T10:12:00-03:00";

function readList(params: SearchParams, key: string): string[] {
  const value = params[key];
  return typeof value === "string" && value ? value.split(",") : [];
}

export function resolveBookingSelection(
  params: SearchParams,
  options: { defaultToPack?: boolean } = {}
): BookingSelection | null {
  const spaceId = typeof params.space === "string" ? params.space : DEFAULT_SPACE_ID;
  const space = getSpaceById(spaceId);
  if (!space) return null;

  // Lucía's slot is stored as reserved (the administration dashboard shows it
  // taken), so it is looked up by id instead of by status.
  const defaultSlot =
    spaceId === DEFAULT_SPACE_ID
      ? space.availability.find((s) => s.id === LUCIA_SLOT_ID)
      : undefined;
  const slot =
    space.availability.find((s) => s.id === params.slot) ??
    defaultSlot ??
    space.availability.find((s) => s.status === SlotStatus.AVAILABLE);
  if (!slot) return null;

  const isBareDemo = !("slot" in params) && !("services" in params) && !("packs" in params);
  const packIds =
    isBareDemo && options.defaultToPack && spaceId === DEFAULT_SPACE_ID
      ? [DEFAULT_PACK_ID]
      : readList(params, "packs");
  const packs = space.packs.filter((p) => packIds.includes(p.id));
  const services = space.services.filter((s) => readList(params, "services").includes(s.id));

  return {
    space,
    slot,
    services,
    packs,
    breakdown: calculateBookingTotal(
      slot.basePriceUsd,
      pickComponents(buildMockServiceTree(space), [
        ...packs.map((p) => p.id),
        ...services.map((s) => s.id),
      ])
    ),
  };
}

const PAYMENT_METHOD_LABELS = {
  credit: "Tarjeta de crédito",
  debit: "Tarjeta de débito",
  account: "Dinero en cuenta de Mercado Pago",
} as const;

type PaymentMethodValue = keyof typeof PAYMENT_METHOD_LABELS;

export function describePayment(method: string, installments: number): string {
  const label =
    PAYMENT_METHOD_LABELS[method as PaymentMethodValue] ?? PAYMENT_METHOD_LABELS.credit;
  return method === "credit" && installments > 1 ? `${label} en ${installments} cuotas` : label;
}

export function selectionToQuery(input: {
  spaceId: string;
  slotId: string;
  serviceIds: string[];
  packIds: string[];
  extra?: Record<string, string>;
}): string {
  const params = new URLSearchParams({ space: input.spaceId, slot: input.slotId });
  params.set("services", input.serviceIds.join(","));
  params.set("packs", input.packIds.join(","));
  for (const [key, value] of Object.entries(input.extra ?? {})) params.set(key, value);
  return params.toString();
}
