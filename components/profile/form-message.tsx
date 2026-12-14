"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { FieldError } from "@/components/auth/field-error";

type FormState = { success: boolean; message?: string } | null;

// A failure stays next to the form with its reason; a success is announced in a toast.
export function FormMessage({ state }: { state: FormState }) {
  useEffect(() => {
    if (state?.success && state.message) toast.success(state.message);
  }, [state]);

  if (!state?.message || state.success) return null;
  return <FieldError message={state.message} />;
}
