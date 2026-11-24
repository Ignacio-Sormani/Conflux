import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MiniStatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  color?: "primary" | "success" | "error" | "secondary" | "neutral";
  valueColor?: string;
  className?: string;
}

const iconColorMap = {
  primary: "text-primary-500",
  success: "text-success-500",
  error: "text-error-500",
  secondary: "text-secondary-500",
  neutral: "text-neutral-400",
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
    <div className={cn("rounded-2xl bg-white p-3 ring-1 ring-neutral-200 sm:p-4", className)}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
        <Icon className={cn("size-4 shrink-0", iconColorMap[color])} />
        <span className="truncate">{label}</span>
      </p>
      <p
        className={cn(
          "mt-1.5 font-heading text-xl font-bold tabular-nums leading-none sm:text-2xl",
          valueColor || "text-neutral-900"
        )}
      >
        {value}
      </p>
    </div>
  );
}

interface MiniStatDividerProps {
  className?: string;
}

export function MiniStatDivider({ className }: MiniStatDividerProps) {
  return (
    <div className={cn("col-span-2 hidden items-center sm:col-span-1 lg:flex", className)}>
      <div className="mx-auto h-10 w-px bg-neutral-200" />
    </div>
  );
}
