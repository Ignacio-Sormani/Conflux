import { Query, Schema } from "mongoose";

// Transversal soft-delete middleware (technical solution §10.6): deleted records
// are marked with `deletedAt` instead of being physically removed, and this filter
// discards them transparently for the business logic, so callers never add
// `deletedAt: null` by hand. Pass `{ withDeleted: true }` as a query option to
// bypass the filter when auditing or restoring a record (§10.6 keeps deleted data
// recoverable).
function softDeleteFilter(this: Query<unknown, unknown>) {
  const { withDeleted } = this.getOptions() as { withDeleted?: boolean };
  if (withDeleted) return;
  this.where({ deletedAt: null });
}

// Apply the soft-delete filter to every read and update path of a schema.
export function applySoftDelete(schema: Schema) {
  schema.pre("find", softDeleteFilter);
  schema.pre("findOne", softDeleteFilter);
  schema.pre("findOneAndUpdate", softDeleteFilter);
  schema.pre("countDocuments", softDeleteFilter);
  schema.pre("updateOne", { query: true, document: false }, softDeleteFilter);
  schema.pre("updateMany", softDeleteFilter);
}
