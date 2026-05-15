import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MiniStatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  /** Color scheme for the icon container. Defaults to "primary". */
  color?: "primary" | "success" | "error" | "secondary" | "neutral";
  /** Color override for the value text. If not set, uses neutral-900. */
  valueColor?: string;
  className?: string;
}

const colorMap = {
  primary: "border-primary-100 bg-primary-50 text-primary-600",
  success: "border-success-100 bg-success-50 text-success-600",
  error: "border-error-100 bg-error-50 text-error-600",
  secondary: "border-secondary-100 bg-secondary-50 text-secondary-600",
  neutral: "border-neutral-200 bg-neutral-100 text-neutral-500",
};

export function MiniStatCard({
  icon: Icon,
  value,
  label,
  color = "primary",
  valueColor,
  className,
}: MiniStatCardProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-xl border border-neutral-100 bg-white p-2.5 shadow-sm transition-all hover:-translate-y-px hover:shadow-md",
        className
      )}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
          colorMap[color]
        )}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            "font-heading text-lg font-bold leading-none",
            valueColor || "text-neutral-900"
          )}
        >
          {value}
        </p>
        <p className="text-[10px] font-medium text-neutral-400">{label}</p>
      </div>
    </div>
  );
}

interface MiniStatDividerProps {
  className?: string;
}

export function MiniStatDivider({ className }: MiniStatDividerProps) {
  return (
    <div
      className={cn(
        "col-span-2 hidden items-center sm:col-span-1 lg:flex",
        className
      )}
    >
      <div className="mx-auto h-8 w-px bg-neutral-200" />
    </div>
  );
}
