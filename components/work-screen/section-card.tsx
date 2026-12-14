import { cn } from "@/lib/utils";

interface SectionCardProps {
  icon: React.ElementType;
  title: string;
  description?: string;
  // Shown at the right of the title, like "Gestionar" or a counter.
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

// A white card with its icon tile, for forms and detail pages.
export function SectionCard({ icon: Icon, title, description, aside, className, children }: SectionCardProps) {
  return (
    <section className={cn("rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:p-6", className)}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <Icon className="size-5" />
          </span>
          <div>
            <h2 className="font-heading text-lg font-semibold text-neutral-900">{title}</h2>
            {description && <p className="text-sm text-neutral-600">{description}</p>}
          </div>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
