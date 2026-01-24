import {
  IBooking,
  IEvent,
  IInstitution,
  IPayment,
  IRequest,
  ITicket,
  IUser,
  ISpace,
} from "@/models";
import {
  BookingDocument,
  EventDocument,
  InstitutionDocument,
  PaymentDocument,
  RequestDocument,
  TicketDocument,
  UserDocument,
  SpaceDocument,
} from "@/models";

export function sanitizeInstitution(doc: InstitutionDocument): IInstitution {
  // Safely handle admins array (populated from ObjectId[] to UserDocument[])
  const populatedAdmins = doc.admins as unknown as UserDocument[] | undefined;

  const admins = Array.isArray(populatedAdmins)
    ? populatedAdmins
        .filter((admin) => admin != null && typeof admin === "object" && "_id" in admin)
        .map((admin) => ({
          id: admin._id.toString(),
          firstname: admin.firstname,
          lastname: admin.lastname,
          email: admin.email,
        }))
    : [];

  return {
    id: doc._id.toString(),
    name: doc.name,
    address: doc.address,
    contactPhone: doc.contactPhone,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    isActive: doc.isActive,
    admins,
  };
}

// export function sanitizeUser(doc: UserDocument): IUser {
//   return {
//     id: doc._id.toString(),
//     firstname: doc.firstname,
//     lastname: doc.lastname,
//     email: doc.email,
//     role: doc.role,
//     institution: doc.institution?._id,
//     isActive: doc.isActive,
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }

// export function sanitizeEvent(doc: EventDocument): IEvent {
//   return {
//     id: doc._id.toString(),
//     name: doc.name,
//     description: doc.description,
//     eventDate: doc.eventDate,
//     location: doc.location,
//     space: doc.space?.toString() || "", // Asegura que la referencia se mapea correctamente
//     status: doc.status,
//     guestList: doc.guestList?.map((user) => user.toString()) || [],
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }

// export function sanitizePayment(doc: PaymentDocument): IPayment {
//   return {
//     id: doc._id.toString(),
//     booking: doc.booking?.toString() || "", // Asumiendo que el booking está populated
//     transactionId: doc.transactionId,
//     paymentMethod: doc.paymentMethod,
//     amount: doc.amount,
//     paymentStatus: doc.paymentStatus,
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }

// export function sanitizeRequest(doc: RequestDocument): IRequest {
//   return {
//     id: doc._id.toString(),
//     user: doc.user?.toString() || "",
//     event: doc.event?.toString() || "",
//     space: doc.space?.toString() || "",
//     requestType: doc.requestType,
//     status: doc.status,
//     message: doc.message,
//     response: doc.response || "",
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }

// export function sanitizeTicket(doc: TicketDocument): ITicket {
//   return {
//     id: doc._id.toString(),
//     booking: doc.booking?.toString() || "", // Asumiendo que el booking está populated
//     user: doc.user?.toString() || "",
//     ticketType: doc.ticketType,
//     price: doc.price,
//     status: doc.status,
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }

// export function sanitizeBooking(doc: BookingDocument): IBooking {
//   return {
//     id: doc._id.toString(),
//     user: doc.user?.toString() || "",
//     space: doc.space?.toString() || "",
//     event: doc.event?.toString() || "",
//     status: doc.status,
//     confirmedStartTime: doc.confirmedStartTime || null,
//     confirmedEndTime: doc.confirmedEndTime || null,
//     totalPrice: doc.totalPrice || 0,
//     contractedServices:
//       doc.contractedServices?.map((service) => ({
//         serviceName: service.serviceName,
//         price: service.price,
//       })) || [],
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }

// export function sanitizeSpace(doc: SpaceDocument): ISpace {
//   return {
//     id: doc._id.toString(),
//     name: doc.name,
//     description: doc.description,
//     location: doc.location,
//     capacity: doc.capacity,
//     services: doc.services || [],
//     createdAt: doc.createdAt,
//     updatedAt: doc.updatedAt,
//   };
// }
