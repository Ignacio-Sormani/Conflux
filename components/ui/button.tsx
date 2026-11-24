import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary-500 text-white shadow-sm hover:bg-primary-600 active:bg-primary-700 focus-visible:ring-primary-500/50",

        secondary:
          "bg-secondary-500 text-white shadow-sm hover:bg-secondary-600 active:bg-secondary-700 focus-visible:ring-secondary-500/50",

        gradient:
          "bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-md hover:shadow-lg hover:from-primary-600 hover:to-secondary-600 active:from-primary-700 active:to-secondary-700 focus-visible:ring-primary-500/50",

        outline:
          "border-2 border-primary-500 bg-transparent text-primary-700 hover:bg-primary-50 active:bg-primary-100 focus-visible:ring-primary-500/50",

        "outline-secondary":
          "border-2 border-secondary-500 bg-transparent text-secondary-700 hover:bg-secondary-50 active:bg-secondary-100 focus-visible:ring-secondary-500/50",

        ghost:
          "bg-transparent text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200 focus-visible:ring-neutral-500/50",

        destructive:
          "bg-error-500 text-white shadow-sm hover:bg-error-600 active:bg-error-700 focus-visible:ring-error-500/50",

        success:
          "bg-success-500 text-white shadow-sm hover:bg-success-600 active:bg-success-700 focus-visible:ring-success-500/50",

        link:
          "text-primary-600 underline-offset-4 hover:underline hover:text-primary-700 focus-visible:ring-primary-500/50",
      },
      size: {
        // Mobile touch targets should be min 48px (h-12), desktop can be smaller
        xs: "h-9 md:h-7 px-2.5 text-xs rounded gap-1.5",
        sm: "h-10 md:h-8 px-3 text-xs rounded gap-1.5",
        default: "h-12 md:h-10 px-4 py-2 rounded-md",
        lg: "h-12 md:h-11 px-6 text-base rounded-md",
        xl: "h-12 px-8 text-lg rounded-lg",
        icon: "size-12 md:size-10 p-0",
        "icon-sm": "size-12 md:size-8 p-0",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      iconLeft,
      iconRight,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    // Slot accepts a single child, so with asChild the child element carries
    // its own content; the loading spinner and icon slots only apply to <button>.
    if (asChild) {
      return (
        <Slot
          data-slot="button"
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    const Comp = "button";

    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <Loader2 className="animate-spin" />
        )}
        {!loading && iconLeft && iconLeft}
        {children}
        {!loading && iconRight && iconRight}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
