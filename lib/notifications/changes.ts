import { NotificationType } from "@/lib/enums";

export type BookingChange = "PAID" | "CANCELLED" | "WITHDRAWN" | "CANCELLED_OUT_OF_TERM" | "EXPIRED";
export type SupportQueryChange = "ESCALATED" | "CLOSED_BY_CLIENT" | "TEAM_REPLIED" | "RESOLVED";
export type GuestChange = "GUEST_CONFIRMED" | "GUEST_DECLINED";

export type Change = BookingChange | SupportQueryChange | GuestChange;

export type RecipientScope = "SPACE_ADMINS" | "SUPERADMINS" | "CLIENT";

export const CHANGE_TYPE: Record<Change, NotificationType> = {
  PAID: NotificationType.BOOKING,
  CANCELLED: NotificationType.BOOKING,
  WITHDRAWN: NotificationType.BOOKING,
  CANCELLED_OUT_OF_TERM: NotificationType.BOOKING,
  EXPIRED: NotificationType.BOOKING,
  ESCALATED: NotificationType.SUPPORT_QUERY,
  CLOSED_BY_CLIENT: NotificationType.SUPPORT_QUERY,
  TEAM_REPLIED: NotificationType.SUPPORT_QUERY,
  RESOLVED: NotificationType.SUPPORT_QUERY,
  GUEST_CONFIRMED: NotificationType.GUEST,
  GUEST_DECLINED: NotificationType.GUEST,
};

export const CHANGE_RECIPIENTS: Record<Change, RecipientScope[]> = {
  PAID: ["SPACE_ADMINS", "CLIENT"],
  CANCELLED: ["SPACE_ADMINS"],
  WITHDRAWN: ["SPACE_ADMINS", "SUPERADMINS"],
  CANCELLED_OUT_OF_TERM: ["CLIENT", "SPACE_ADMINS"],
  EXPIRED: ["CLIENT"],
  ESCALATED: ["SUPERADMINS"],
  CLOSED_BY_CLIENT: ["SUPERADMINS"],
  TEAM_REPLIED: ["CLIENT"],
  RESOLVED: ["CLIENT"],
  GUEST_CONFIRMED: ["CLIENT"],
  GUEST_DECLINED: ["CLIENT"],
};
