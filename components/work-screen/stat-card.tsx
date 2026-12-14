import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: React.ElementType;
  iconClass: string;
  label: string;
  value: React.ReactNode;
  caption?: string;
}

export function StatCard({ icon: Icon, iconClass, label, value, caption }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-neutral-200">
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", iconClass)}>
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-neutral-500">{label}</p>
        <p className="font-heading text-2xl font-bold tabular-nums text-neutral-900">
          {value}
          {caption && <span className="text-sm font-semibold text-neutral-400"> {caption}</span>}
        </p>
      </div>
    </div>
  );
}
