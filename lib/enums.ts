export enum UserRole {
  CLIENT = "CLIENT",
  ADMIN = "ADMIN",
  SUPERADMIN = "SUPERADMIN",
}

export enum ClientPlan {
  BASIC = "BASIC",
  PREMIUM = "PREMIUM",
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

export enum RequestType {
  RESERVATION_APPROVAL = "RESERVATION_APPROVAL",
  BUDGET = "BUDGET",
}

export enum RequestStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  CANCELLED = "CANCELLED",
}

export enum BudgetStatus {
  ISSUED = "ISSUED",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
  EXPIRED = "EXPIRED",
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

export enum InvitationStatus {
  PENDING = "PENDING",
  SENT = "SENT",
  CONFIRMED = "CONFIRMED",
  DECLINED = "DECLINED",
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

export enum InteractionType {
  QUERY = "QUERY",
  REPORT = "REPORT",
  REVIEW = "REVIEW",
}

export enum InteractionStatus {
  OPEN = "OPEN",
  IN_PROGRESS = "IN_PROGRESS",
  RESPONDED = "RESPONDED",
  CLOSED = "CLOSED",
}

export enum ReportType {
  ERROR = "ERROR",
  SUGGESTION = "SUGGESTION",
  COMPLAINT = "COMPLAINT",
}

export enum NotificationType {
  REQUEST = "REQUEST",
  BUDGET = "BUDGET",
  BOOKING = "BOOKING",
  EVENT = "EVENT",
  QUERY = "QUERY",
  REPORT = "REPORT",
  SYSTEM = "SYSTEM",
}

export enum SubscriptionPlan {
  PREMIUM = "PREMIUM",
  PROFESSIONAL = "PROFESSIONAL",
}

export enum SubscriptionMode {
  MONTHLY = "MONTHLY",
  SEMIANNUAL_PACKAGE = "SEMIANNUAL_PACKAGE",
  ANNUAL_PACKAGE = "ANNUAL_PACKAGE",
}

export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  CANCELLATION_SCHEDULED = "CANCELLATION_SCHEDULED",
  READ_ONLY = "READ_ONLY",
}

export enum EventType {
  WEDDING = "WEDDING",
  BIRTHDAY = "BIRTHDAY",
  CORPORATE = "CORPORATE",
  CONFERENCE = "CONFERENCE",
  OTHER = "OTHER",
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

export enum TaskStatus {
  PENDING = "PENDING",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
}
