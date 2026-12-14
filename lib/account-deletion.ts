import { isLastActiveAdmin } from "@/lib/administration-admins";
import { BookingStatus, UserRole } from "@/lib/enums";
import { findCurrentSubscription } from "@/lib/plan-access";
import { fail, ok, type Result } from "@/lib/result";
import { Booking } from "@/models";

export async function canDeleteAccount(userId: string, role: UserRole): Promise<Result> {
  if (role === UserRole.SUPERADMIN) {
    return fail("La cuenta del Super Admin no se puede eliminar");
  }

  if (role === UserRole.ADMIN) {
    return (await isLastActiveAdmin(userId))
      ? fail("Sos el último administrador activo de tu administración. Sumá otro administrador antes de eliminar tu cuenta")
      : ok();
  }

  const hasOpenBookings = await Booking.exists({
    client: userId,
    status: { $in: [BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED] },
  });
  if (hasOpenBookings) {
    return fail("Tenés reservas pendientes de pago o confirmadas. Podés eliminar tu cuenta cuando estén completadas o canceladas");
  }

  if (await findCurrentSubscription(userId)) {
    return fail("Tenés un plan vigente. Podés eliminar tu cuenta cuando lo des de baja y termine el período pagado");
  }

  return ok();
}

// The account is soft deleted, but the data that identifies the person is
// replaced: the record stays for audits and its bookings and payments are kept.
// The email gets a unique placeholder, so the person can sign up again.
export function anonymizedAccount(userId: string) {
  return {
    firstname: "Usuario",
    lastname: "eliminado",
    email: `deleted-${userId}@conflux.test`,
    $unset: { phone: 1, password: 1 },
    isActive: false,
    emailNotifications: false,
    deletedAt: new Date(),
  };
}
