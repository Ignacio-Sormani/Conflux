"use client";

import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/work-screen/section-card";

interface InlineFormCardProps {
  icon: React.ElementType;
  title: string;
  children: React.ReactNode;
}

// The add or edit form of a panel, in its own card below the list. The page does not
// scroll to it when it opens.
export function InlineFormCard({ icon, title, children }: InlineFormCardProps) {
  return (
    <SectionCard icon={icon} title={title} className="ring-2 ring-primary-200">
      {children}
    </SectionCard>
  );
}

interface FormActionsProps {
  submitLabel: string;
  isPending: boolean;
  onCancel: () => void;
}

export function FormActions({ submitLabel, isPending, onCancel }: FormActionsProps) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:justify-end">
      <Button type="button" variant="ghost" size="lg" onClick={onCancel}>
        Cancelar
      </Button>
      <Button type="submit" variant="gradient" size="lg" disabled={isPending} loading={isPending}>
        {submitLabel}
      </Button>
    </div>
  );
}
