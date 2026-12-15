import { cn } from "@/lib/utils";

// The table of a configuration panel, as in the Espacios list: fixed layout from lg,
// the first column on the left and the others centered with a fixed width.
export const PANEL_TABLE = "hidden w-full table-fixed text-sm lg:table";
export const PANEL_TABLE_HEAD =
  "border-b border-neutral-200 bg-neutral-50 text-center text-xs text-neutral-500 [&>th]:px-3 [&>th]:py-3 [&>th]:font-medium [&>th:not(:last-child)]:border-r [&>th:not(:last-child)]:border-neutral-200 [&>th:first-child]:pl-4 [&>th:first-child]:text-left";
export const PANEL_TABLE_ROW =
  "text-center align-middle transition-colors hover:bg-primary-50/50 [&>td]:px-3 [&>td]:py-3 [&>td:first-child]:pl-4 [&>td:first-child]:text-left";
// Below lg each row is a compact item: data on the left, actions on the right.
export const PANEL_LIST = "divide-y divide-neutral-100 lg:hidden";
export const PANEL_LIST_ITEM = "flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-primary-50/50";

interface PanelCardProps {
  icon: React.ElementType;
  title: string;
  // The main action of the section, at the right of the title.
  action?: React.ReactNode;
  // A line below the content, like the rules of the section or a counter.
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

// A white card with its title bar, for the list of a configuration panel.
export function PanelCard({ icon: Icon, title, action, footer, className, children }: PanelCardProps) {
  return (
    <section className={cn("flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200", className)}>
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <Icon className="size-5" />
          </span>
          <h2 className="font-heading text-lg font-semibold text-neutral-900">{title}</h2>
        </div>
        {action}
      </div>
      <div className="flex-1">{children}</div>
      {footer && (
        <div className="flex flex-col gap-1 border-t border-neutral-100 px-4 py-3 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          {footer}
        </div>
      )}
    </section>
  );
}

// The page of a panel fills the viewport like the other list pages.
export const PANEL_PAGE =
  "flex min-h-[calc(100dvh-6rem)] flex-col gap-5 md:min-h-[calc(100dvh-2.5rem)] lg:min-h-[calc(100dvh-4rem)]";
