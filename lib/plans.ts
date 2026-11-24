import { SubscriptionPlan } from "@/lib/enums";

export interface PlanDetails {
  plan: SubscriptionPlan;
  name: string;
  monthlyPriceUsd: number;
  maxActiveEvents: number;
  hasFreeTrial: boolean;
  package?: { months: number; priceUsd: number };
  features: string[];
}

export const FREE_TRIAL_DAYS = 14;

export const PLANS: Record<SubscriptionPlan, PlanDetails> = {
  [SubscriptionPlan.PREMIUM]: {
    plan: SubscriptionPlan.PREMIUM,
    name: "Premium",
    monthlyPriceUsd: 20,
    maxActiveEvents: 5,
    hasFreeTrial: true,
    package: { months: 6, priceUsd: 80 },
    features: [
      "Comparación de espacios",
      "Hasta 5 eventos activos",
      "Checklist, itinerario y control de costos",
      "Invitados, grupos e invitaciones por correo",
    ],
  },
  [SubscriptionPlan.PROFESSIONAL]: {
    plan: SubscriptionPlan.PROFESSIONAL,
    name: "Profesional",
    monthlyPriceUsd: 40,
    maxActiveEvents: 25,
    hasFreeTrial: false,
    features: [
      "Todo lo del plan Premium",
      "Hasta 25 eventos activos",
      "Registro del ingreso con código",
      "Agenda del día",
      "Evento anterior como base",
      "Encuesta posterior",
    ],
  },
};
