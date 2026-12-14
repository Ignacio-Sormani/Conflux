import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProfileSectionProps {
  icon: LucideIcon;
  title: string;
  description: string;
  danger?: boolean;
  children: React.ReactNode;
}

export function ProfileSection({ icon: Icon, title, description, danger, children }: ProfileSectionProps) {
  return (
    <section
      className={cn(
        "rounded-2xl bg-white p-5 ring-1 sm:p-6",
        danger ? "ring-error-200" : "ring-neutral-200"
      )}
    >
      <div className="mb-5 flex items-start gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full",
            danger ? "bg-error-50 text-error-600" : "bg-primary-50 text-primary-600"
          )}
        >
          <Icon className="size-5" />
        </div>
        <div>
          <h2 className="font-heading text-lg font-semibold text-neutral-900">{title}</h2>
          <p className="text-sm text-neutral-600">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
