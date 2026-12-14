import { CheckCircle2 } from "lucide-react";
import { FieldError } from "@/components/auth/field-error";

// The result of a profile form: green when it worked, red with the reason when not.
export function FormMessage({ state }: { state: { success: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  if (!state.success) return <FieldError message={state.message} />;

  return (
    <div className="flex items-center gap-1.5 rounded-md bg-success-50 px-3 py-2 text-xs text-success-700 animate-in slide-in-from-top-1">
      <CheckCircle2 className="size-3.5 shrink-0" />
      <span>{state.message}</span>
    </div>
  );
}
