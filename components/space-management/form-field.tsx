import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

// A label, its input and the message of the field when it is invalid.
export function FormField({ id, label, required = false, error, className, children }: FormFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id} className="text-sm font-semibold text-neutral-700">
        {label}
        {required && <span className="text-error-500"> *</span>}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-error-600">
          {error}
        </p>
      )}
    </div>
  );
}

// The props an input needs to show its error and keep what was typed.
export function fieldProps(field: string, errors: Record<string, string>, defaultValue: string) {
  return {
    id: field,
    name: field,
    defaultValue,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
    variant: errors[field] ? ("error" as const) : undefined,
  };
}
