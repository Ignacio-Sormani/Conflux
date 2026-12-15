import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

type SearchParams = Record<string, string | string[] | undefined>;

// A panel opened from the space form returns to it, still within the creation if
// it is one; opened from the detail, it returns to the detail.
export function panelOrigin(spaceId: string, searchParams: SearchParams) {
  const fromForm = searchParams.from === "form";
  const created = fromForm && searchParams.created === "1";
  return {
    backHref: fromForm ? `/admin/spaces/${spaceId}/edit${created ? "?created=1" : ""}` : `/admin/spaces/${spaceId}`,
    // Kept in the links that stay within the panel, like its tabs.
    query: fromForm ? `from=form${created ? "&created=1" : ""}` : "",
  };
}

// The top of each configuration panel of a space: the way back and "{space} > {section}".
export function PanelHeader({ backHref, spaceName, section }: { backHref: string; spaceName: string; section: string }) {
  return (
    <div className="space-y-1">
      <Link
        href={backHref}
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver al espacio
      </Link>
      <h1 className="flex flex-wrap items-center gap-x-2 font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
        <span className="text-neutral-500">{spaceName}</span>
        <ChevronRight aria-label=">" className="size-5 text-neutral-400 sm:size-6" />
        <span>{section}</span>
      </h1>
    </div>
  );
}
