"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden rounded-full",
  {
    variants: {
      size: {
        xs: "size-6 text-xs",
        sm: "size-8 text-sm",
        md: "size-10 text-base",
        lg: "size-12 text-lg",
        xl: "size-16 text-xl",
        "2xl": "size-24 text-2xl",
      },
      bordered: {
        true: "ring-2 ring-background ring-offset-2",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      bordered: false,
    },
  }
);

const avatarStatusVariants = cva(
  "absolute bottom-0 right-0 block rounded-full ring-2 ring-background",
  {
    variants: {
      size: {
        xs: "size-1.5",
        sm: "size-2",
        md: "size-2.5",
        lg: "size-3",
        xl: "size-4",
        "2xl": "size-6",
      },
      status: {
        online: "bg-success-500",
        offline: "bg-neutral-400",
        busy: "bg-error-500",
        away: "bg-warning-500",
      },
    },
    defaultVariants: {
      size: "md",
      status: "online",
    },
  }
);

export interface AvatarProps
  extends React.ComponentProps<typeof AvatarPrimitive.Root>,
    VariantProps<typeof avatarVariants> {
  status?: "online" | "offline" | "busy" | "away";
  showStatus?: boolean;
}

function Avatar({
  className,
  size,
  bordered,
  status,
  showStatus = false,
  ...props
}: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size, bordered }), className)}
      {...props}
    >
      {props.children}
      {showStatus && status && (
        <span
          className={cn(avatarStatusVariants({ size, status }))}
          aria-label={`Status: ${status}`}
        />
      )}
    </AvatarPrimitive.Root>
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  );
}

const fallbackGradients = [
  "bg-gradient-to-br from-primary-400 to-primary-600",
  "bg-gradient-to-br from-secondary-400 to-secondary-600",
  "bg-gradient-to-br from-primary-500 to-secondary-500",
  "bg-gradient-to-br from-success-400 to-success-600",
  "bg-gradient-to-br from-info-400 to-info-600",
  "bg-gradient-to-br from-warning-400 to-warning-600",
];

function getGradientFromInitials(initials: string): string {
  const charCode = initials.charCodeAt(0) + (initials.charCodeAt(1) || 0);
  return fallbackGradients[charCode % fallbackGradients.length];
}

interface AvatarFallbackProps
  extends React.ComponentProps<typeof AvatarPrimitive.Fallback> {
  useGradient?: boolean;
}

function AvatarFallback({
  className,
  useGradient = true,
  children,
  ...props
}: AvatarFallbackProps) {
  const initials = typeof children === "string" ? children : "";
  const gradientClass = useGradient ? getGradientFromInitials(initials) : "bg-neutral-200";

  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full font-semibold text-white uppercase",
        gradientClass,
        !useGradient && "text-neutral-700",
        className
      )}
      {...props}
    >
      {children}
    </AvatarPrimitive.Fallback>
  );
}

interface AvatarGroupProps {
  children: React.ReactNode;
  max?: number;
  className?: string;
}

function AvatarGroup({ children, max = 4, className }: AvatarGroupProps) {
  const childrenArray = React.Children.toArray(children);
  const displayedChildren = childrenArray.slice(0, max);
  const remainingCount = childrenArray.length - max;

  return (
    <div className={cn("flex -space-x-3", className)}>
      {displayedChildren}
      {remainingCount > 0 && (
        <Avatar className="border-2 border-background">
          <AvatarFallback useGradient={false} className="bg-neutral-300 text-neutral-700 text-xs">
            +{remainingCount}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup };
