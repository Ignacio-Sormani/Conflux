"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface ListFooterProps {
  shown: number;
  total: number;
  noun: string;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

const PAGE_BUTTON =
  "flex size-12 items-center justify-center rounded-lg text-neutral-600 hover:bg-primary-50 hover:text-primary-600 disabled:opacity-30 md:size-9";

// "Mostrando X de Y …" and the pagination. Pages start at 0.
export function ListFooter({ shown, total, noun, page, pageCount, onPageChange }: ListFooterProps) {
  return (
    <div className="flex flex-col gap-3 border-t border-neutral-100 px-4 py-3 text-sm text-neutral-600 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Mostrando <span className="font-semibold text-neutral-900">{shown}</span> de{" "}
        <span className="font-semibold text-neutral-900">{total}</span> {noun}
      </p>
      <div className="flex items-center gap-1 self-end sm:self-auto">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          aria-label="Página anterior"
          className={PAGE_BUTTON}
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="tabular-nums">
          {page + 1} / {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount - 1}
          aria-label="Página siguiente"
          className={PAGE_BUTTON}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
