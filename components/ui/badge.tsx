import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary-500 text-white hover:bg-primary-600",
        secondary:
          "border-transparent bg-secondary-500 text-white hover:bg-secondary-600",
        outline:
          "border-neutral-300 bg-transparent text-neutral-700 hover:bg-neutral-50",
        ghost: "border-transparent bg-neutral-100 text-neutral-700 hover:bg-neutral-200",

        // Semantic variants
        success:
          "border-transparent bg-success-500 text-white hover:bg-success-600",
        warning:
          "border-transparent bg-warning-500 text-white hover:bg-warning-600",
        error:
          "border-transparent bg-error-500 text-white hover:bg-error-600",
        info: "border-transparent bg-info-500 text-white hover:bg-info-600",

        // Status variants for Conflux booking/event statuses
        pending:
          "border-transparent bg-warning-100 text-warning-700 border-warning-300",
        approved:
          "border-transparent bg-success-100 text-success-700 border-success-300",
        confirmed:
          "border-transparent bg-primary-100 text-primary-700 border-primary-300",
        rejected:
          "border-transparent bg-error-100 text-error-700 border-error-300",
        cancelled:
          "border-transparent bg-error-100 text-error-700 border-error-300",
        completed:
          "border-transparent bg-success-100 text-success-700 border-success-300",
        draft:
          "border-transparent bg-neutral-100 text-neutral-700 border-neutral-300",

        // Outline status variants
        "outline-success":
          "border-success-500 bg-transparent text-success-700 hover:bg-success-50",
        "outline-warning":
          "border-warning-500 bg-transparent text-warning-700 hover:bg-warning-50",
        "outline-error":
          "border-error-500 bg-transparent text-error-700 hover:bg-error-50",
        "outline-info":
          "border-info-500 bg-transparent text-info-700 hover:bg-info-50",
      },
      size: {
        sm: "px-2 py-0.5 text-xs rounded",
        md: "px-2.5 py-0.5 text-xs rounded-md",
        lg: "px-3 py-1 text-sm rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
  icon?: React.ReactNode;
}

function Badge({ className, variant, size, dot = false, icon, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      )}
      {icon && <span className="[&>svg]:size-3.5">{icon}</span>}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
