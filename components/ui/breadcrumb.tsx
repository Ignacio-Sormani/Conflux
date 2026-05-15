import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight, MoreHorizontal, Slash } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const breadcrumbVariants = cva("", {
  variants: {
    variant: {
      default: "text-neutral-600",
      primary: "text-primary-600",
      secondary: "text-secondary-600",
    },
    size: {
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

export interface BreadcrumbProps
  extends React.ComponentProps<"nav">,
    VariantProps<typeof breadcrumbVariants> {
  separator?: "chevron" | "slash" | "dot";
}

function Breadcrumb({
  variant,
  size,
  separator = "chevron",
  className,
  ...props
}: BreadcrumbProps) {
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      data-separator={separator}
      className={cn(breadcrumbVariants({ variant, size }), className)}
      {...props}
    />
  );
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 break-words sm:gap-2.5",
        className
      )}
      {...props}
    />
  );
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5 sm:gap-2", className)}
      {...props}
    />
  );
}

function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : "a";

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "transition-colors duration-200 hover:text-primary-600 font-medium inline-flex items-center gap-2",
        className
      )}
      {...props}
    />
  );
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn(
        "font-semibold text-neutral-900 inline-flex items-center gap-2",
        className
      )}
      {...props}
    />
  );
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  const separator = React.useContext(BreadcrumbSeparatorContext);

  const getSeparatorIcon = () => {
    if (children) return children;

    switch (separator) {
      case "slash":
        return <Slash className="size-4" />;
      case "dot":
        return <span className="text-neutral-400">•</span>;
      case "chevron":
      default:
        return <ChevronRight className="size-4" />;
    }
  };

  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("text-neutral-400 [&>svg]:size-4", className)}
      {...props}
    >
      {getSeparatorIcon()}
    </li>
  );
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More</span>
    </span>
  );
}

const BreadcrumbSeparatorContext = React.createContext<
  "chevron" | "slash" | "dot"
>("chevron");

function BreadcrumbProvider({
  separator = "chevron",
  children,
}: {
  separator?: "chevron" | "slash" | "dot";
  children: React.ReactNode;
}) {
  return (
    <BreadcrumbSeparatorContext.Provider value={separator}>
      {children}
    </BreadcrumbSeparatorContext.Provider>
  );
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  BreadcrumbProvider,
};
