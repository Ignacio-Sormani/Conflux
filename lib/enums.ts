export enum UserRole {
  CLIENT = "CLIENT",
  ADMIN = "ADMIN",
  SUPERADMIN = "SUPERADMIN",
}

export enum EventStatus {
  PLANNING = "PLANNING",
  CONFIRMED = "CONFIRMED",
  ONGOING = "ONGOING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum BookingStatus {
  REQUESTED = "REQUESTED",
  APPROVED = "APPROVED",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  COMPLETED = "COMPLETED",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}

export enum RequestType {
  COMMUNICATION = "COMMUNICATION",
  RESERVATION_APPROVAL = "RESERVATION_APPROVAL",
  BUDGET = "BUDGET",
}

export enum RequestStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  COMPLETED = "COMPLETED",
}

export enum TicketType {
  QUERY = "QUERY",
  REPORT = "REPORT",
}

export enum TicketStatus {
  NEW = "NEW",
  IN_PROGRESS = "IN_PROGRESS",
  RESOLVED = "RESOLVED",
  CLOSED = "CLOSED",
}

export enum TicketPriority {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  URGENT = "URGENT",
}

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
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
