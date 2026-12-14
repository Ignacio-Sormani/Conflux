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
export async function getOwnProfile() {
  const id = (await auth())?.user?.id;
  if (!id) return { success: false, message: "No hay una sesión iniciada", data: null };

  try {
    await connectToDB();
    const user = await User.findOne({ _id: id })
      .select("firstname lastname email phone emailNotifications role")
      .lean();
    if (!user) return { success: false, message: "No se encontró tu cuenta", data: null };

    const subscription = user.role === UserRole.CLIENT ? await findCurrentSubscription(id) : null;

    const profile: Profile = {
      id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      phone: user.phone,
      emailNotifications: user.emailNotifications,
      role: user.role,
      plan: subscription?.plan,
    };
    return { success: true, data: profile };
  } catch {
    return { success: false, message: "No se pudo cargar tu perfil", data: null };
  }
}
