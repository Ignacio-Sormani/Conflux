import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface ListEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  onClearFilters?: () => void;
  clearLabel?: string;
  // A link (href) or a button (onClick); a link also works from a Server Component.
  action?: {
    label: string;
    icon?: LucideIcon;
    onClick?: () => void;
    href?: string;
  };
  className?: string;
  children?: React.ReactNode;
}

export function ListEmptyState({
  icon: Icon,
  title,
  description,
  onClearFilters,
  clearLabel = "Limpiar filtros",
  action,
  className,
  children,
}: ListEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-200 bg-neutral-50/50 py-10 text-center",
        className
      )}
    >
      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-100 to-secondary-100">
        <Icon className="h-5 w-5 text-neutral-500" />
      </div>
      <h3 className="text-sm font-bold text-neutral-900">{title}</h3>
      {description && (
        <p className="mt-0.5 max-w-xs text-[11px] text-neutral-500">
          {description}
        </p>
      )}
      {action ? (
        action.href ? (
          <Button asChild variant="gradient" size="xs" className="mt-3 gap-1.5 rounded-lg">
            <Link href={action.href}>
              {action.icon && React.createElement(action.icon, { className: "h-3 w-3" })}
              {action.label}
            </Link>
          </Button>
        ) : (
          <Button
            variant="gradient"
            size="xs"
            className="mt-3 gap-1.5 rounded-lg"
            onClick={action.onClick}
          >
            {action.icon &&
              React.createElement(action.icon, { className: "h-3 w-3" })}
            {action.label}
          </Button>
        )
      ) : (
        onClearFilters && (
          <Button
            variant="outline"
            size="xs"
            className="mt-3 gap-1.5 rounded-lg"
            onClick={onClearFilters}
          >
            <X className="h-3 w-3" />
            {clearLabel}
          </Button>
        )
      )}
      {children}
    </div>
  );
}
