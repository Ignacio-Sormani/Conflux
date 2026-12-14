import type { Document, Schema, Types } from "mongoose";
import type { Change } from "@/lib/notifications/changes";
import type { Subscriber } from "@/lib/notifications/subscribers";

export interface IPublisherMethods {
  subscribe(subscriber: Subscriber): void;
  unsubscribe(subscriber: Subscriber): void;
  notifySubscribers(change: Change): Promise<void>;
}

// The subscribers are kept in $locals: they belong to the current request,
// not to the stored document.
function subscribersOf(doc: Document) {
  doc.$locals.subscribers ??= [];
  return doc.$locals.subscribers as Subscriber[];
}

export function applyPublisher(schema: Schema) {
  schema.methods.subscribe = function (this: Document, subscriber: Subscriber) {
    subscribersOf(this).push(subscriber);
  };

  schema.methods.unsubscribe = function (this: Document, subscriber: Subscriber) {
    this.$locals.subscribers = subscribersOf(this).filter((s) => s !== subscriber);
  };

  schema.methods.notifySubscribers = async function (this: Document<Types.ObjectId>, change: Change) {
    for (const subscriber of subscribersOf(this)) {
      await subscriber.update(this, change);
    }
  };
}
