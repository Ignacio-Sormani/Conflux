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
  createdAt: Date;
  administration?: { name: string; isActive: boolean } | null;
}

// The current plan of every client comes in a single query, so the detail
// panel opens without asking the server again.
export async function getUsers() {
  try {
    await connectToDB();

    const [users, subscriptions] = await Promise.all([
      User.find({})
        .select("firstname lastname email phone role isActive createdAt administration")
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
      subscriptions.map((s) => [
        s.client.toString(),
        { plan: s.plan, status: s.status, endDate: s.endDate.toISOString() },
      ])
    );

    const data: ManagedUser[] = users.map((user) => {
      const id = user._id.toString();
      return {
        id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt.toISOString(),
        administration: user.administration
          ? { name: user.administration.name, isActive: user.administration.isActive }
          : undefined,
        subscription: subscriptionByClient.get(id),
      };
    });

    return { success: true, data };
  } catch {
    return { success: false, message: "No se pudieron cargar los usuarios", data: [] };
  }
}
