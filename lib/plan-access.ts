import { EventStatus, SubscriptionPlan, SubscriptionStatus } from "@/lib/enums";
import { PLANS } from "@/lib/plans";
import { Event, Subscription, type ISubscriptionSchema } from "@/models";

export type PlanFeature = "events" | "mailings" | "checkIn";

const PLAN_FEATURES: Record<SubscriptionPlan, PlanFeature[]> = {
  [SubscriptionPlan.PREMIUM]: ["events", "mailings"],
  [SubscriptionPlan.PROFESSIONAL]: ["events", "mailings", "checkIn"],
};

// A scheduled cancellation keeps full access until the paid period ends, when
// the scheduled task finishes the subscription.
export function findCurrentSubscription(clientId: string) {
  return Subscription.findOne({
    client: clientId,
    status: { $in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLATION_SCHEDULED] },
  }).lean();
}

export function planIncludes(subscription: ISubscriptionSchema | null, feature: PlanFeature) {
  return subscription !== null && PLAN_FEATURES[subscription.plan].includes(feature);
}

export function activeEventLimit(subscription: ISubscriptionSchema) {
  return PLANS[subscription.plan].maxActiveEvents;
}

export function countActiveEvents(clientId: string) {
  return Event.countDocuments({
    client: clientId,
    status: { $in: [EventStatus.CREATED, EventStatus.CONFIRMED] },
  });
}
