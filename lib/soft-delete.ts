import { Query, Schema } from "mongoose";

// Callers never add `deletedAt: null` by hand: this filter drops deleted
// records from every query. Pass `{ withDeleted: true }` as a query option to
// bypass it when auditing or restoring a record.
function softDeleteFilter(this: Query<unknown, unknown>) {
  const { withDeleted } = this.getOptions() as { withDeleted?: boolean };
  if (withDeleted) return;
  this.where({ deletedAt: null });
}

export function applySoftDelete(schema: Schema) {
  schema.pre("find", softDeleteFilter);
  schema.pre("findOne", softDeleteFilter);
  schema.pre("findOneAndUpdate", softDeleteFilter);
  schema.pre("countDocuments", softDeleteFilter);
  schema.pre("updateOne", { query: true, document: false }, softDeleteFilter);
  schema.pre("updateMany", softDeleteFilter);
}
