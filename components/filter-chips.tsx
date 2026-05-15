"use client";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface FilterGroup<T extends string = string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}

interface FilterChipsProps {
  /** Array of filter groups to render. Each group gets a label and a set of chips. */
  groups: FilterGroup[];
  /** Called when the "clear" button is clicked. If not provided, the clear button won't show. */
  onClear?: () => void;
  /** Whether any filters are active (shows the clear button). */
  hasActiveFilters?: boolean;
  /** Text shown on the right side, e.g. "12 de 50". */
  resultText?: string;
  className?: string;
}

export function FilterChips({
  groups,
  onClear,
  hasActiveFilters,
  resultText,
  className,
}: FilterChipsProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {groups.map((group, groupIdx) => (
        <div key={groupIdx} className="contents">
          {groupIdx > 0 && <div className="mx-1 h-4 w-px bg-neutral-200" />}
          <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            {group.label}
          </span>
          {group.options.map((option) => (
            <button
              key={option.value}
              onClick={() => group.onChange(option.value)}
              className={cn(
                "rounded-lg px-2.5 py-1.5 md:py-1 text-[11px] font-medium transition-all min-h-[2rem] md:min-h-0",
                group.value === option.value
                  ? "bg-primary-500 text-white shadow-sm shadow-primary-500/25"
                  : "bg-white text-neutral-500 shadow-sm ring-1 ring-neutral-100 hover:text-neutral-700 hover:ring-neutral-200"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      ))}

      {hasActiveFilters && onClear && (
        <>
          <div className="mx-1 h-4 w-px bg-neutral-200" />
          <button
            onClick={onClear}
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 md:py-1 text-[11px] font-medium text-error-500 transition-all hover:bg-error-50 min-h-[2rem] md:min-h-0"
          >
            <X className="h-3 w-3" />
            Limpiar
          </button>
        </>
      )}

      {resultText && (
        <span className="ml-auto text-[11px] text-neutral-400">
          {resultText}
        </span>
      )}
    </div>
  );
}
