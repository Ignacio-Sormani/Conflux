"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  /** Current page (1-indexed) */
  currentPage: number;
  /** Total number of items */
  totalItems: number;
  /** Items per page */
  pageSize: number;
  /** Callback when page changes */
  onPageChange: (page: number) => void;
  /** Label for items (e.g. "usuarios", "instituciones") */
  itemLabel?: string;
  /** Additional class names for the root container */
  className?: string;
}

function getVisiblePages(current: number, total: number): (number | "dots")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "dots")[] = [1];

  if (current > 3) {
    pages.push("dots");
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) {
    pages.push("dots");
  }

  pages.push(total);

  return pages;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "elementos",
  className,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  const visiblePages = getVisiblePages(currentPage, totalPages);

  if (totalItems <= pageSize) return null;

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 sm:flex-row sm:justify-between",
        className
      )}
    >
      {/* Item range info */}
      <p className="text-[11px] text-neutral-400 tabular-nums">
        <span className="font-semibold text-neutral-600">{startItem}</span>
        {" - "}
        <span className="font-semibold text-neutral-600">{endItem}</span>
        {" de "}
        <span className="font-semibold text-neutral-600">{totalItems}</span>{" "}
        {itemLabel}
      </p>

      {/* Controls */}
      <nav className="flex items-center gap-1" aria-label="Paginación">
        {/* First page */}
        <button
          onClick={() => onPageChange(1)}
          disabled={isFirstPage}
          aria-label="Primera página"
          className={cn(
            "inline-flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-lg text-neutral-400 transition-all",
            "hover:bg-neutral-100 hover:text-neutral-600",
            "disabled:pointer-events-none disabled:opacity-30"
          )}
        >
          <ChevronsLeft className="h-3.5 w-3.5" />
        </button>

        {/* Previous page */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={isFirstPage}
          aria-label="Página anterior"
          className={cn(
            "inline-flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-lg text-neutral-400 transition-all",
            "hover:bg-neutral-100 hover:text-neutral-600",
            "disabled:pointer-events-none disabled:opacity-30"
          )}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-0.5 px-1">
          {visiblePages.map((page, i) =>
            page === "dots" ? (
              <span
                key={`dots-${i}`}
                className="flex h-7 w-5 items-center justify-center text-[11px] text-neutral-300"
                aria-hidden
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                aria-label={`Página ${page}`}
                aria-current={page === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 min-w-[2.25rem] md:h-7 md:min-w-[1.75rem] items-center justify-center rounded-lg px-1.5 text-[11px] font-medium tabular-nums transition-all",
                  page === currentPage
                    ? "bg-primary-500 text-white shadow-sm shadow-primary-500/25"
                    : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
                )}
              >
                {page}
              </button>
            )
          )}
        </div>

        {/* Next page */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={isLastPage}
          aria-label="Página siguiente"
          className={cn(
            "inline-flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-lg text-neutral-400 transition-all",
            "hover:bg-neutral-100 hover:text-neutral-600",
            "disabled:pointer-events-none disabled:opacity-30"
          )}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        {/* Last page */}
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={isLastPage}
          aria-label="Última página"
          className={cn(
            "inline-flex h-9 w-9 md:h-7 md:w-7 items-center justify-center rounded-lg text-neutral-400 transition-all",
            "hover:bg-neutral-100 hover:text-neutral-600",
            "disabled:pointer-events-none disabled:opacity-30"
          )}
        >
          <ChevronsRight className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  );
}
