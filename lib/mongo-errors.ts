// A unique index rejects the second of two concurrent writes that both passed
// the "already exists" check, with MongoDB error code 11000.
export function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}
