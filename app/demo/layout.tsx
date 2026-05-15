"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Foundations first, then components alphabetically
const demoNavItems = [
  // Foundations
  {
    title: "Colors",
    href: "/demo/colors",
    category: "foundations",
  },
  {
    title: "Logos",
    href: "/demo/logos",
    category: "foundations",
  },
  {
    title: "Typography",
    href: "/demo/typography",
    category: "foundations",
  },
  // Components (alphabetically sorted)
  {
    title: "Accordion",
    href: "/demo/accordion",
    category: "components",
  },
  {
    title: "Alert Dialog",
    href: "/demo/alert-dialog",
    category: "components",
  },
  {
    title: "Avatars",
    href: "/demo/avatars",
    category: "components",
  },
  {
    title: "Badges",
    href: "/demo/badges",
    category: "components",
  },
  {
    title: "Breadcrumbs",
    href: "/demo/breadcrumbs",
    category: "components",
  },
  {
    title: "Buttons",
    href: "/demo/buttons",
    category: "components",
  },
  {
    title: "Calendar",
    href: "/demo/calendar",
    category: "components",
  },
  {
    title: "Cards",
    href: "/demo/cards",
    category: "components",
  },
  {
    title: "Carousel",
    href: "/demo/carousel",
    category: "components",
  },
  {
    title: "Combobox",
    href: "/demo/combobox",
    category: "components",
  },
  {
    title: "Dialogs",
    href: "/demo/dialogs",
    category: "components",
  },
  {
    title: "Dropdown",
    href: "/demo/dropdown-menu",
    category: "components",
  },
  {
    title: "Empty State",
    href: "/demo/empty-state",
    category: "components",
  },
  {
    title: "Forms",
    href: "/demo/form-controls",
    category: "components",
  },
  {
    title: "Inputs",
    href: "/demo/inputs",
    category: "components",
  },
  {
    title: "Navigation",
    href: "/demo/navigation",
    category: "components",
  },
  {
    title: "Progress",
    href: "/demo/progress",
    category: "components",
  },
  {
    title: "Separator",
    href: "/demo/separator",
    category: "components",
  },
  {
    title: "Sheet",
    href: "/demo/sheet",
    category: "components",
  },
  {
    title: "Skeleton",
    href: "/demo/skeleton",
    category: "components",
  },
  {
    title: "Slider",
    href: "/demo/slider",
    category: "components",
  },
  {
    title: "Space Card",
    href: "/demo/space-card",
    category: "components",
  },
  {
    title: "Spinner",
    href: "/demo/spinner",
    category: "components",
  },
  {
    title: "Stats Card",
    href: "/demo/stats-card",
    category: "components",
  },
  {
    title: "Switch",
    href: "/demo/switch",
    category: "components",
  },
  {
    title: "Tables",
    href: "/demo/tables",
    category: "components",
  },
  {
    title: "Tabs",
    href: "/demo/tabs",
    category: "components",
  },
  {
    title: "Toast",
    href: "/demo/toast",
    category: "components",
  },
  {
    title: "Tooltip",
    href: "/demo/tooltip",
    category: "components",
  },
];

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const foundations = demoNavItems.filter(
    (item) => item.category === "foundations"
  );
  const components = demoNavItems.filter(
    (item) => item.category === "components"
  );

  return (
    <div className="flex min-h-screen">
      {/* Compact Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-56 border-r border-neutral-200 bg-white">
        <div className="flex h-full flex-col p-4">
          {/* Header */}
          <div className="mb-6">
            <Link
              href="/demo"
              className="flex items-center gap-2 text-lg font-bold text-neutral-900"
            >
              <div className="rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 p-1.5">
                <Code2 className="h-4 w-4 text-white" />
              </div>
              <span>Components</span>
            </Link>
            <p className="mt-1 text-xs text-neutral-600">
              Conflux Design System
            </p>
          </div>

          {/* Navigation - Scrollable layout */}
          <nav className="flex-1 overflow-y-auto">
            {/* Foundations */}
            <div className="mb-6">
              <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Foundations
              </h3>
              <div className="space-y-0.5">
                {foundations.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "block rounded-md px-2 py-1.5 text-sm font-medium transition-colors",
                      pathname === item.href
                        ? "bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-900"
                        : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                    )}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>

            {/* Components - Two columns for compact display */}
            <div>
              <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Components
              </h3>
              <div className="grid grid-cols-2 gap-x-1 gap-y-0.5">
                {components.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "block rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                      pathname === item.href
                        ? "bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-900"
                        : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                    )}
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            </div>
          </nav>

          {/* Footer */}
          <div className="mt-4 border-t border-neutral-200 pt-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xs text-neutral-600 transition-colors hover:text-neutral-900"
            >
              <span>←</span>
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-56 flex-1">{children}</main>
    </div>
  );
}
