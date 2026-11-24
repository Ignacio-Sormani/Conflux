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
  groups: FilterGroup[];
  onClear?: () => void;
  hasActiveFilters?: boolean;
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
          <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
            {group.label}
          </span>
          {group.options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => group.onChange(option.value)}
              aria-pressed={group.value === option.value}
              className={cn(
                "min-h-12 rounded-full px-3 text-xs font-medium transition-colors md:min-h-8",
                group.value === option.value
                  ? "bg-primary-500 text-white"
                  : "bg-white text-neutral-600 ring-1 ring-neutral-200 hover:text-neutral-900 hover:ring-primary-300"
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
            type="button"
            onClick={onClear}
            className="flex min-h-12 items-center gap-1 rounded-full px-3 text-xs font-medium text-error-500 transition-colors hover:bg-error-50 md:min-h-8"
          >
            <X className="h-3 w-3" />
            Limpiar
          </button>
        </>
      )}

      {resultText && (
        <span className="ml-auto text-xs tabular-nums text-neutral-500">
          {resultText}
        </span>
      )}
    </div>
  );
}
