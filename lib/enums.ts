export enum UserRole {
  CLIENT = "CLIENT",
  ADMIN = "ADMIN",
  SUPERADMIN = "SUPERADMIN",
}

export enum SubscriptionPlan {
  PREMIUM = "PREMIUM",
  PROFESSIONAL = "PROFESSIONAL",
}

export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  CANCELLATION_SCHEDULED = "CANCELLATION_SCHEDULED",
  FINISHED = "FINISHED",
}

export enum SpaceCategory {
  SOCIAL = "SOCIAL",
  CORPORATE = "CORPORATE",
  RECREATIONAL = "RECREATIONAL",
  CONFERENCE = "CONFERENCE",
}

export enum SlotStatus {
  AVAILABLE = "AVAILABLE",
  BLOCKED = "BLOCKED",
  RESERVED = "RESERVED",
  // Final: an available slot 24 hours or less before its start can no longer be booked.
  EXPIRED = "EXPIRED",
}

export enum BookingStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum EventStatus {
  CREATED = "CREATED",
  CONFIRMED = "CONFIRMED",
  FINALIZED = "FINALIZED",
  CANCELLED = "CANCELLED",
}

export enum InvitationStatus {
  NOT_SENT = "NOT_SENT",
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  DECLINED = "DECLINED",
  CHECKED_IN = "CHECKED_IN",
  VOIDED = "VOIDED",
}

export enum GuestResponse {
  CONFIRM = "CONFIRM",
  DECLINE = "DECLINE",
}

export enum CommunicationType {
  INVITATION = "INVITATION",
  REMINDER = "REMINDER",
  UPDATE = "UPDATE",
  CANCELLATION = "CANCELLATION",
  VOIDING = "VOIDING",
}

export enum SupportQueryStatus {
  OPEN = "OPEN",
  ESCALATED = "ESCALATED",
  IN_PROGRESS = "IN_PROGRESS",
  CLOSED = "CLOSED",
}

export enum MessageAuthor {
  CLIENT = "CLIENT",
  ASSISTANT = "ASSISTANT",
  TEAM = "TEAM",
}

export enum EscalationReason {
  CLIENT_REQUEST = "CLIENT_REQUEST",
  ASSISTANT_UNRESOLVED = "ASSISTANT_UNRESOLVED",
  OUT_OF_TERM_CANCELLATION = "OUT_OF_TERM_CANCELLATION",
}

export enum NotificationType {
  BOOKING = "BOOKING",
  SUPPORT_QUERY = "SUPPORT_QUERY",
  GUEST = "GUEST",
}
