import { auth } from "@/auth";
import { connectToDB } from "@/lib/database";
import { UserRole, type SubscriptionPlan } from "@/lib/enums";
import { findCurrentSubscription } from "@/lib/plan-access";
import { User } from "@/models";

export interface Profile {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone?: string;
  emailNotifications: boolean;
  role: UserRole;
  // The plan in force of a client, if any.
  plan?: SubscriptionPlan;
}

// The profile of the signed-in user, read from the database rather than from
// the session, which only carries the name.
export async function getOwnProfile(): Promise<Profile | null> {
  const id = (await auth())?.user?.id;
  if (!id) return null;

  await connectToDB();
  const user = await User.findOne({ _id: id }).select("firstname lastname email phone emailNotifications role").lean();
  if (!user) return null;

  const subscription = user.role === UserRole.CLIENT ? await findCurrentSubscription(id) : null;

  return {
    id,
    firstname: user.firstname,
    lastname: user.lastname,
    email: user.email,
    phone: user.phone,
    emailNotifications: user.emailNotifications,
    role: user.role,
    plan: subscription?.plan,
  };
}
