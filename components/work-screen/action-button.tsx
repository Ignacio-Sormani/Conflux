"use client";

import { Loader2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type ActionTone = "primary" | "secondary" | "error" | "success";

const ACTION_TONES: Record<ActionTone, { button: string; tooltip: string; dot: string }> = {
  primary: {
    button: "hover:bg-primary-50 hover:text-primary-600 hover:ring-primary-200 hover:shadow-primary-500/20",
    tooltip: "shadow-primary-500/25",
    dot: "bg-primary-400 shadow-[0_0_6px] shadow-primary-400",
  },
  secondary: {
    button: "hover:bg-secondary-50 hover:text-secondary-600 hover:ring-secondary-200 hover:shadow-secondary-500/20",
    tooltip: "shadow-secondary-500/25",
    dot: "bg-secondary-400 shadow-[0_0_6px] shadow-secondary-400",
  },
  error: {
    button: "hover:bg-error-50 hover:text-error-600 hover:ring-error-200 hover:shadow-error-500/20",
    tooltip: "shadow-error-500/25",
    dot: "bg-error-400 shadow-[0_0_6px] shadow-error-400",
  },
  success: {
    button: "hover:bg-success-50 hover:text-success-600 hover:ring-success-200 hover:shadow-success-500/20",
    tooltip: "shadow-success-500/25",
    dot: "bg-success-400 shadow-[0_0_6px] shadow-success-400",
  },
};

const BUTTON_CLASS =
  "group/action flex size-12 items-center justify-center rounded-xl text-neutral-500 ring-1 ring-transparent transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:pointer-events-none md:size-9";

interface ActionButtonProps {
  label: string;
  ariaLabel: string;
  icon: React.ElementType;
  tone: ActionTone;
  pending?: boolean;
  // An action whose screen does not exist yet shows disabled.
  disabled?: boolean;
  onClick: () => void;
}

// An icon button of a list row, with a tooltip that names the action.
export function ActionButton({
  label,
  ariaLabel,
  icon: Icon,
  tone,
  pending = false,
  disabled = false,
  onClick,
}: ActionButtonProps) {
  const styles = ACTION_TONES[tone];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          aria-busy={pending}
          disabled={pending || disabled}
          onClick={onClick}
          className={cn(BUTTON_CLASS, styles.button, disabled && "opacity-40")}
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin text-primary-500" />
          ) : (
            <Icon className="size-4 transition-transform duration-200 group-hover/action:scale-110" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent
        sideOffset={6}
        className={cn("flex items-center gap-2 py-1.5 pr-3 pl-2.5 ring-1 ring-white/10", styles.tooltip)}
      >
        <span className={cn("size-1.5 rounded-full", styles.dot)} />
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
