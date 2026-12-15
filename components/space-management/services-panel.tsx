import Link from "next/link";
import { Layers, Package } from "lucide-react";
import { PANEL_PAGE } from "@/components/space-management/panel-card";
import { PanelHeader } from "@/components/space-management/panel-header";
import { PacksTab } from "@/components/space-management/packs-tab";
import { ServicesTab } from "@/components/space-management/services-tab";
import type { PackItem, ServiceItem } from "@/lib/data/spaces";
import { cn } from "@/lib/utils";

type ServicesPanelProps = { spaceId: string; spaceName: string; backHref: string; originQuery: string } & (
  | { tab: "services"; services: ServiceItem[] }
  | { tab: "packs"; packs: PackItem[] }
);

// Individual services and packs share the screen, each in its own tab.
export function ServicesPanel(props: ServicesPanelProps) {
  const { spaceId, spaceName, backHref, originQuery, tab } = props;
  const href = `/admin/spaces/${spaceId}/services`;
  const withOrigin = (query: string) => {
    const full = [query, originQuery].filter(Boolean).join("&");
    return full ? `${href}?${full}` : href;
  };
  const tabs = [
    { key: "services", label: "Servicios", icon: Layers, href: withOrigin("") },
    { key: "packs", label: "Packs", icon: Package, href: withOrigin("tab=packs") },
  ];

  return (
    <div className={PANEL_PAGE}>
      <PanelHeader backHref={backHref} spaceName={spaceName} section="Servicios" />

      <nav aria-label="Servicios y packs">
        <ul className="flex gap-1 border-b border-neutral-200">
          {tabs.map(({ key, label, icon: Icon, href: tabHref }) => (
            <li key={key}>
              <Link
                href={tabHref}
                replace
                scroll={false}
                aria-current={key === tab ? "page" : undefined}
                className={cn(
                  "-mb-px flex min-h-12 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors md:min-h-10",
                  key === tab
                    ? "border-primary-500 text-primary-700"
                    : "border-transparent text-neutral-500 hover:text-neutral-800"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {props.tab === "services" ? (
        <ServicesTab spaceId={spaceId} services={props.services} />
      ) : (
        <PacksTab spaceId={spaceId} packs={props.packs} />
      )}
    </div>
  );
}
