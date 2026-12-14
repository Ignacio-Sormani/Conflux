// A unique index rejects a duplicate with MongoDB error code 11000. It is the
// only real guard: two concurrent writes could both pass a previous lookup.
export function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

// The field of the unique index that rejected the write, e.g. "email".
export function duplicateKeyField(error: unknown): string | undefined {
  if (!isDuplicateKeyError(error)) return undefined;
  const { keyPattern } = error as { keyPattern?: Record<string, unknown> };
  return keyPattern ? Object.keys(keyPattern)[0] : undefined;
}
