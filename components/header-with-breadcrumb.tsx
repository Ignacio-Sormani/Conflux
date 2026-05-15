"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ChevronRight, Home } from "lucide-react";

const SEGMENT_LABELS: Record<string, string> = {
  client: "Inicio",
  admin: "Admin",
  superadmin: "Super Admin",
  explore: "Explorar",
  events: "Mis Eventos",
  bookings: "Reservas",
  favorites: "Favoritos",
  spaces: "Espacios",
  institutions: "Instituciones",
  users: "Usuarios",
  tickets: "Tickets",
  requests: "Solicitudes",
  payments: "Pagos",
  settings: "Configuraci\u00f3n",
  profile: "Perfil",
};

export function HeaderWithBreadcrumb() {
  const pathname = usePathname();

  const pathSegments = pathname.split("/").filter(Boolean);
  const breadcrumbs = pathSegments.map((segment, index) => {
    const href = "/" + pathSegments.slice(0, index + 1).join("/");
    const label =
      SEGMENT_LABELS[segment] ||
      segment
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    return { label, href, isLast: index === pathSegments.length - 1 };
  });

  return (
    <header className="sticky top-0 z-20 hidden shrink-0 md:block">
      <div className="flex h-14 items-center gap-4 border-b border-neutral-200/80 bg-white/70 px-6 backdrop-blur-xl">
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={crumb.href}>
                <BreadcrumbItem>
                  {crumb.isLast ? (
                    <BreadcrumbPage className="text-sm font-semibold text-neutral-900">
                      {crumb.label}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      href={crumb.href}
                      className="text-xs font-medium text-neutral-500 transition-colors hover:text-primary-600"
                    >
                      {index === 0 ? (
                        <span className="flex items-center gap-1.5">
                          <Home className="h-3.5 w-3.5" />
                          {crumb.label}
                        </span>
                      ) : (
                        crumb.label
                      )}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!crumb.isLast && (
                  <BreadcrumbSeparator>
                    <ChevronRight className="h-3 w-3 text-neutral-300" />
                  </BreadcrumbSeparator>
                )}
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </header>
  );
}
