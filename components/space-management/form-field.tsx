import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// Every half hour of the day: "00:00", "00:30" … "23:30".
const TIMES = Array.from({ length: 48 }, (_, index) => {
  const hours = String(Math.floor(index / 2)).padStart(2, "0");
  return `${hours}:${index % 2 === 0 ? "00" : "30"}`;
});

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

export function TimeSelect({ field, label, error, defaultValue }: { field: string; label: string; error?: string; defaultValue?: string }) {
  return (
    <FormField id={field} label={label} required error={error}>
      <Select name={field} defaultValue={defaultValue || undefined}>
        <SelectTrigger
          id={field}
          aria-invalid={error ? true : undefined}
          className={cn("h-12 rounded-lg", error && "border-error-500")}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {TIMES.map((time) => (
            <SelectItem key={time} value={time} className="min-h-10 tabular-nums">
              {time}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}
