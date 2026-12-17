import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  error: "bg-error-50 text-error-600",
  success: "bg-success-50 text-success-600",
  primary: "bg-primary-50 text-primary-600",
  warning: "bg-warning-50 text-warning-600",
};

export type DialogTone = keyof typeof TONES;

// The round icon at the top of every dialog: red for what removes, cancels or deactivates,
// green for what activates or confirms, cyan for any other action, amber for what is not allowed.
export function DialogIcon({ icon: Icon, tone }: { icon: LucideIcon; tone: DialogTone }) {
  return (
    <div className={cn("mx-auto mb-2 flex size-12 items-center justify-center rounded-full sm:mx-0", TONES[tone])}>
      <Icon className="size-6" />
    </div>
  );
}
