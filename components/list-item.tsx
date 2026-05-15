import React from "react";
import { cn } from "@/lib/utils";
import { MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/* ─── Avatar ─── */

interface ListItemAvatarBaseProps {
  /** Whether to show the status dot. */
  showStatus?: boolean;
  /** Status indicator: true = green, false = gray. */
  isActive?: boolean;
  className?: string;
}

interface ListItemAvatarWithInitials extends ListItemAvatarBaseProps {
  /** Two-letter initials to display. */
  initials: string;
  icon?: never;
}

interface ListItemAvatarWithIcon extends ListItemAvatarBaseProps {
  initials?: never;
  /** Lucide icon to display instead of initials. */
  icon: React.ElementType;
}

type ListItemAvatarProps = ListItemAvatarWithInitials | ListItemAvatarWithIcon;

export function ListItemAvatar({
  initials,
  icon: Icon,
  showStatus,
  isActive,
  className,
}: ListItemAvatarProps) {
  return (
    <div
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 shadow-sm",
        className
      )}
    >
      {Icon ? (
        <Icon className="h-4 w-4 text-white" />
      ) : (
        <span className="text-[11px] font-bold text-white">{initials}</span>
      )}
      {showStatus && (
        <div
          className={cn(
            "absolute -bottom-px -right-px h-2.5 w-2.5 rounded-full border-[1.5px] border-white",
            isActive ? "bg-success-500" : "bg-neutral-400"
          )}
        />
      )}
    </div>
  );
}

/* ─── Info ─── */

interface ListItemInfoProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemInfo({ children, className }: ListItemInfoProps) {
  return <div className={cn("min-w-0 flex-1", className)}>{children}</div>;
}

/* ─── Info Row (title line with optional badge) ─── */

interface ListItemTitleRowProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemTitleRow({
  children,
  className,
}: ListItemTitleRowProps) {
  return (
    <div className={cn("flex items-center gap-1.5", className)}>{children}</div>
  );
}

/* ─── Title ─── */

interface ListItemTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemTitle({ children, className }: ListItemTitleProps) {
  return (
    <h4
      className={cn(
        "truncate text-[13px] font-semibold text-neutral-900",
        className
      )}
    >
      {children}
    </h4>
  );
}

/* ─── Detail row (secondary info with icons) ─── */

interface ListItemDetailsProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemDetails({ children, className }: ListItemDetailsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[11px] text-neutral-400",
        className
      )}
    >
      {children}
    </div>
  );
}

/* ─── Detail item (icon + text) ─── */

interface ListItemDetailProps {
  icon: React.ElementType;
  children: React.ReactNode;
  /** Additional visibility classes, e.g. "hidden md:flex" */
  className?: string;
}

export function ListItemDetail({
  icon: Icon,
  children,
  className,
}: ListItemDetailProps) {
  return (
    <span className={cn("flex items-center gap-1 truncate", className)}>
      <Icon className="h-2.5 w-2.5 shrink-0" />
      {children}
    </span>
  );
}

/* ─── Actions dropdown ─── */

export interface ListItemAction {
  label: string;
  icon: React.ElementType;
  onClick: () => void;
  /** Applies a semantic color. Defaults to neutral. */
  variant?: "default" | "danger" | "success";
  /** If true, renders a separator before this action. */
  separator?: boolean;
}

interface ListItemActionsProps {
  actions: ListItemAction[];
  menuLabel?: string;
  className?: string;
}

const actionVariantStyles = {
  default: "cursor-pointer gap-2 rounded-lg text-[11px]",
  danger:
    "cursor-pointer gap-2 rounded-lg text-[11px] text-error-600 focus:bg-error-50 focus:text-error-600",
  success:
    "cursor-pointer gap-2 rounded-lg text-[11px] text-success-600 focus:bg-success-50 focus:text-success-600",
};

export function ListItemActions({
  actions,
  menuLabel = "Acciones",
  className,
}: ListItemActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn(
            "h-9 w-9 md:h-7 md:w-7 shrink-0 rounded-md text-neutral-400 transition-all data-[state=open]:text-neutral-600",
            className
          )}
        >
          <MoreVertical className="h-3.5 w-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 rounded-xl">
        <DropdownMenuLabel className="text-[11px] font-semibold">
          {menuLabel}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {actions.map((action, idx) => (
          <React.Fragment key={idx}>
            {action.separator && <DropdownMenuSeparator />}
            <DropdownMenuItem
              onClick={action.onClick}
              className={actionVariantStyles[action.variant || "default"]}
            >
              <action.icon className="h-3 w-3" />
              {action.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ─── Root list item ─── */

interface ListItemProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItem({ children, className }: ListItemProps) {
  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-lg border border-transparent bg-neutral-50/30 px-3 py-2.5 transition-all duration-150 hover:border-primary-100 hover:bg-white hover:shadow-sm",
        className
      )}
    >
      {children}
    </div>
  );
}
