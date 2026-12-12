import mongoose, { Schema, model, type Model } from "mongoose";

// Technical collection outside the domain (docs/deviations.md): it hands out
// correlative numbers atomically, so two records created at the same time
// never get the same number.
export interface ICounterSchema {
  name: string;
  value: number;
}

const CounterSchema = new Schema<ICounterSchema>({
  name: { type: String, required: true, unique: true },
  value: { type: Number, required: true, default: 0 },
});

export const Counter =
  (mongoose.models.Counter as Model<ICounterSchema> | undefined) ??
  model<ICounterSchema>("Counter", CounterSchema);

export async function nextCounterValue(name: string): Promise<number> {
  const counter = await Counter.findOneAndUpdate(
    { name },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: "after" }
  ).lean();
  return counter.value;
}
