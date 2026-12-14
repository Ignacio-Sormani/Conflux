// A broken business rule is a result with the reason for the UI, not an exception.
export type Result<T = void> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly reason: string };

export const ok = <T = void>(value?: T): Result<T> => ({ ok: true, value: value as T });
export const fail = (reason: string): Result<never> => ({ ok: false, reason });
