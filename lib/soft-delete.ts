import { Query, Schema } from "mongoose";

// Typed soft delete middleware — filters out records where deletedAt is not null
function softDeleteFilter(this: Query<unknown, unknown>) {
  this.where({ deletedAt: null });
}

// Apply soft delete pre-find hooks to a schema
export function applySoftDelete(schema: Schema) {
  schema.pre("find", softDeleteFilter);
  schema.pre("findOne", softDeleteFilter);
  schema.pre("findOneAndUpdate", softDeleteFilter);
  schema.pre("countDocuments", softDeleteFilter);
}
