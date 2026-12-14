import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function FieldError({ message, center }: { message?: string; center?: boolean }) {
  if (!message) return null;
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-md bg-error-50 px-3 py-2 text-xs text-error-700 animate-in slide-in-from-top-1",
        center && "justify-center"
      )}
    >
      <AlertCircle className="size-3.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
