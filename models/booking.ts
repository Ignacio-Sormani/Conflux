import mongoose, { Schema, model, Document, Types } from "mongoose";
import { BookingStatus } from "@/lib/enums";
import { IUser, ISpace, IEvent } from "@/models";

export interface IContractedService {
  serviceName: string;
  price: number;
}

export interface BookingDocument extends Document {
  user: Types.ObjectId;
  space: Types.ObjectId;
  event?: Types.ObjectId;
  status: BookingStatus;
  confirmedStartTime?: Date;
  confirmedEndTime?: Date;
  totalPrice?: number;
  contractedServices?: IContractedService[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IBooking {
  id: string;
  user: IUser;
  space: ISpace;
  event?: IEvent;
  status: BookingStatus;
  confirmedStartTime?: Date;
  confirmedEndTime?: Date;
  totalPrice?: number;
  contractedServices?: IContractedService[];
  createdAt: Date;
  updatedAt: Date;
}

const ContractedServiceSchema = new Schema<IContractedService>(
  {
    serviceName: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const BookingSchema = new Schema<BookingDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    space: { type: Schema.Types.ObjectId, ref: "Space", required: true },
    event: { type: Schema.Types.ObjectId, ref: "Event" },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.REQUESTED,
      required: true,
    },
    confirmedStartTime: { type: Date },
    confirmedEndTime: { type: Date },
    totalPrice: { type: Number },
    contractedServices: { type: [ContractedServiceSchema], default: [] },
  },
  { timestamps: true }
);

export const Booking =
  mongoose.models?.Booking || model<BookingDocument>("Booking", BookingSchema);
