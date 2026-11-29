export enum UserRole {
  CLIENT = "CLIENT",
  ADMIN = "ADMIN",
  SUPERADMIN = "SUPERADMIN",
}

export enum EventStatus {
  CREATED = "CREATED",
  CONFIRMED = "CONFIRMED",
  FINALIZED = "FINALIZED",
  CANCELLED = "CANCELLED",
}

export enum BookingStatus {
  PENDING_PAYMENT = "PENDING_PAYMENT",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  COMPLETED = "COMPLETED",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum PaymentMethod {
  MERCADO_PAGO = "MERCADO_PAGO",
  BANK_TRANSFER = "BANK_TRANSFER",
}

export enum SlotStatus {
  AVAILABLE = "AVAILABLE",
  BLOCKED = "BLOCKED",
  RESERVED = "RESERVED",
}

export enum ServiceType {
  INDIVIDUAL = "INDIVIDUAL",
  PACK = "PACK",
}

export enum SpaceCategory {
  SOCIAL = "SOCIAL",
  CORPORATE = "CORPORATE",
  RECREATIONAL = "RECREATIONAL",
  CULTURAL = "CULTURAL",
  SPORTS = "SPORTS",
  CONFERENCE = "CONFERENCE",
  OTHER = "OTHER",
}

export enum NotificationType {
  BOOKING = "BOOKING",
  SUPPORT_CASE = "SUPPORT_CASE",
  GUEST = "GUEST",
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

export enum GuestInvitationStatus {
  NOT_SENT = "NOT_SENT",
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  DECLINED = "DECLINED",
  CHECKED_IN = "CHECKED_IN",
  VOIDED = "VOIDED",
}

export enum ResponseOrigin {
  GUEST = "GUEST",
  CLIENT = "CLIENT",
}
