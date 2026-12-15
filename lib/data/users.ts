import type { Types } from "mongoose";
import { connectToDB } from "@/lib/database";
import { SubscriptionStatus, type SubscriptionPlan, type UserRole } from "@/lib/enums";
import { Subscription, User } from "@/models";

export interface ManagedUser {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  // Never activated with the code: only its owner can activate it.
  isPendingActivation: boolean;
  createdAt: string;
  administration?: { name: string; isActive: boolean };
  subscription?: { plan: SubscriptionPlan; status: SubscriptionStatus; endDate: string };
}

interface LeanManagedUser {
  _id: Types.ObjectId;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  activatedAt?: Date;
  createdAt: Date;
  administration?: { name: string; isActive: boolean } | null;
}

// The current plan of every client comes in a single query, so the detail
// panel opens without asking the server again.
export async function getUsers(): Promise<ManagedUser[]> {
  await connectToDB();

  const [users, subscriptions] = await Promise.all([
    User.find({})
      .select("firstname lastname email phone role isActive activatedAt createdAt administration")
      .populate("administration", "name isActive")
      .collation({ locale: "es" })
      .sort({ firstname: 1, lastname: 1 })
      .lean<LeanManagedUser[]>(),
    Subscription.find({
      status: { $in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.CANCELLATION_SCHEDULED] },
    })
      .select("client plan status endDate")
      .lean(),
  ]);

  const subscriptionByClient = new Map(
    subscriptions.map((subscription) => [
      subscription.client.toString(),
      { plan: subscription.plan, status: subscription.status, endDate: subscription.endDate.toISOString() },
    ])
  );

  return users.map((user) => {
    const id = user._id.toString();
    return {
      id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      isPendingActivation: !user.activatedAt,
      createdAt: user.createdAt.toISOString(),
      administration: user.administration
        ? { name: user.administration.name, isActive: user.administration.isActive }
        : undefined,
      subscription: subscriptionByClient.get(id),
    };
  });
}
