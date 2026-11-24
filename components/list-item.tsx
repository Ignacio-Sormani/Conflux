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

interface ListItemAvatarBaseProps {
  showStatus?: boolean;
  isActive?: boolean;
  className?: string;
}

interface ListItemAvatarWithInitials extends ListItemAvatarBaseProps {
  initials: string;
  icon?: never;
}

interface ListItemAvatarWithIcon extends ListItemAvatarBaseProps {
  initials?: never;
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
        "relative flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500",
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

interface ListItemInfoProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemInfo({ children, className }: ListItemInfoProps) {
  return <div className={cn("min-w-0 flex-1", className)}>{children}</div>;
}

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

interface ListItemTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemTitle({ children, className }: ListItemTitleProps) {
  return (
    <h4
      className={cn(
        "truncate text-sm font-semibold text-neutral-900",
        className
      )}
    >
      {children}
    </h4>
  );
}

interface ListItemDetailsProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItemDetails({ children, className }: ListItemDetailsProps) {
  return (
    <div
      className={cn(
        "mt-0.5 flex items-center gap-3 text-xs text-neutral-500",
        className
      )}
    >
      {children}
    </div>
  );
}

interface ListItemDetailProps {
  icon: React.ElementType;
  children: React.ReactNode;
  className?: string;
}

export function ListItemDetail({
  icon: Icon,
  children,
  className,
}: ListItemDetailProps) {
  return (
    <span className={cn("flex items-center gap-1 truncate", className)}>
      <Icon className="size-3.5 shrink-0 text-neutral-400" />
      {children}
    </span>
  );
}

export interface ListItemAction {
  label: string;
  icon: React.ElementType;
  onClick: () => void;
  variant?: "default" | "danger" | "success";
  separator?: boolean;
}

interface ListItemActionsProps {
  actions: ListItemAction[];
  menuLabel?: string;
  className?: string;
}

const actionVariantStyles = {
  default: "min-h-12 cursor-pointer gap-2 rounded-lg text-sm md:min-h-10",
  danger:
    "min-h-12 cursor-pointer gap-2 rounded-lg text-sm text-error-600 focus:bg-error-50 focus:text-error-600 md:min-h-10",
  success:
    "min-h-12 cursor-pointer gap-2 rounded-lg text-sm text-success-600 focus:bg-success-50 focus:text-success-600 md:min-h-10",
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
            "size-12 shrink-0 rounded-lg text-neutral-400 transition-colors data-[state=open]:text-neutral-700 md:size-9",
            className
          )}
          aria-label={menuLabel}
        >
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-xl">
        <DropdownMenuLabel className="text-xs font-semibold text-neutral-500">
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
              <action.icon className="size-4" />
              {action.label}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ListItemProps {
  children: React.ReactNode;
  className?: string;
}

export function ListItem({ children, className }: ListItemProps) {
  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-neutral-50",
        className
      )}
    >
      {children}
    </div>
  );
}
