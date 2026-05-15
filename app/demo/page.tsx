import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Palette,
  Pipette,
  MousePointerClick,
  User,
  Route,
  Tag,
  Type,
  LayoutGrid,
  Table as TableIcon,
  MessageSquare,
  CheckSquare,
  Images,
  MoreVertical,
  Loader,
  Calendar as CalendarIcon,
  Sparkles,
  Minus,
  Box,
  CalendarClock,
} from "lucide-react";

const demoCategories = [
  // Foundations
  {
    title: "Colors",
    description: "Complete color palette and design system",
    href: "/demo/colors",
    icon: Pipette,
    category: "foundations",
  },
  {
    title: "Logos",
    description: "All Conflux logo variants and usage examples",
    href: "/demo/logos",
    icon: Palette,
    category: "foundations",
  },
  {
    title: "Typography",
    description: "Text styles, headings, and hierarchy",
    href: "/demo/typography",
    icon: Type,
    category: "foundations",
  },
  // Components
  {
    title: "Accordion",
    description: "Collapsible content sections",
    href: "/demo/accordion",
    icon: LayoutGrid,
    category: "components",
  },
  {
    title: "Alert Dialog",
    description: "Confirmation dialogs for destructive actions",
    href: "/demo/alert-dialog",
    icon: MessageSquare,
    category: "components",
  },
  {
    title: "Avatars",
    description: "User profile avatars with status and group support",
    href: "/demo/avatars",
    icon: User,
    category: "components",
  },
  {
    title: "Badges",
    description: "Status indicators and labels for bookings and events",
    href: "/demo/badges",
    icon: Tag,
    category: "components",
  },
  {
    title: "Breadcrumbs",
    description: "Navigation breadcrumbs for hierarchical page structure",
    href: "/demo/breadcrumbs",
    icon: Route,
    category: "components",
  },
  {
    title: "Buttons",
    description: "Interactive button components with multiple variants",
    href: "/demo/buttons",
    icon: MousePointerClick,
    category: "components",
  },
  {
    title: "Calendar",
    description: "Date pickers for booking and scheduling",
    href: "/demo/calendar",
    icon: CalendarIcon,
    category: "components",
  },
  {
    title: "Cards",
    description: "Flexible card containers for content display",
    href: "/demo/cards",
    icon: LayoutGrid,
    category: "components",
  },
  {
    title: "Carousel",
    description: "Simple image carousel for event space photos",
    href: "/demo/carousel",
    icon: Images,
    category: "components",
  },
  {
    title: "Combobox",
    description: "Searchable dropdown select for long lists",
    href: "/demo/combobox",
    icon: CheckSquare,
    category: "components",
  },
  {
    title: "Dialogs",
    description: "Modal dialogs for interactions and forms",
    href: "/demo/dialogs",
    icon: MessageSquare,
    category: "components",
  },
  {
    title: "Dropdown Menu",
    description: "Action menus with checkboxes and radio options",
    href: "/demo/dropdown-menu",
    icon: MoreVertical,
    category: "components",
  },
  {
    title: "List Empty State",
    description: "Compact empty states for lists and filtered views",
    href: "/demo/empty-state",
    icon: Box,
    category: "components",
  },
  {
    title: "Form Controls",
    description: "Select dropdowns, checkboxes, and radio buttons",
    href: "/demo/form-controls",
    icon: CheckSquare,
    category: "components",
  },
  {
    title: "Inputs",
    description: "Form inputs with validation states and icons",
    href: "/demo/inputs",
    icon: Type,
    category: "components",
  },
  {
    title: "Navigation",
    description: "Navigation menus and list items",
    href: "/demo/navigation",
    icon: Route,
    category: "components",
  },
  {
    title: "Progress",
    description: "Progress bars for loading and completion states",
    href: "/demo/progress",
    icon: Loader,
    category: "components",
  },
  {
    title: "Separator",
    description: "Visual dividers for organizing content",
    href: "/demo/separator",
    icon: Minus,
    category: "components",
  },
  {
    title: "Sheet",
    description: "Slide-in panels for forms and details",
    href: "/demo/sheet",
    icon: LayoutGrid,
    category: "components",
  },
  {
    title: "Skeleton",
    description: "Loading placeholders and states",
    href: "/demo/skeleton",
    icon: Box,
    category: "components",
  },
  {
    title: "Slider",
    description: "Range sliders for filtering numeric values",
    href: "/demo/slider",
    icon: Minus,
    category: "components",
  },
  {
    title: "Spinner",
    description: "Loading spinners for async operations",
    href: "/demo/spinner",
    icon: Loader,
    category: "components",
  },
  {
    title: "Mini Stat Card",
    description: "Compact stat cards for inline metric strips",
    href: "/demo/stats-card",
    icon: Sparkles,
    category: "components",
  },
  {
    title: "Switch",
    description: "Toggle switches for settings",
    href: "/demo/switch",
    icon: CheckSquare,
    category: "components",
  },
  {
    title: "Tables",
    description: "Data tables for structured information",
    href: "/demo/tables",
    icon: TableIcon,
    category: "components",
  },
  {
    title: "Tabs",
    description: "Tabbed interfaces for organizing content",
    href: "/demo/tabs",
    icon: LayoutGrid,
    category: "components",
  },
  {
    title: "Toast",
    description: "Toast notifications for feedback",
    href: "/demo/toast",
    icon: MessageSquare,
    category: "components",
  },
  {
    title: "Tooltip",
    description: "Hover tooltips for additional information",
    href: "/demo/tooltip",
    icon: MessageSquare,
    category: "components",
  },
];

export default function DemoIndexPage() {
  const foundations = demoCategories.filter(
    (c) => c.category === "foundations"
  );
  const components = demoCategories.filter((c) => c.category === "components");

  return (
    <div className="p-8">
      <div className="mb-12">
        <h1 className="text-4xl font-bold">Component Demo</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Visual showcase of all components used in Conflux
        </p>
      </div>

      {/* Foundations */}
      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold text-neutral-900">
          Foundations
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {foundations.map((category) => {
            const Icon = category.icon;
            return (
              <Link key={category.href} href={category.href}>
                <Card className="h-full transition-colors hover:bg-gray-50">
                  <CardHeader>
                    <div className="mb-2 flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>{category.title}</CardTitle>
                    </div>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Components */}
      <section>
        <h2 className="mb-6 text-2xl font-bold text-neutral-900">Components</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {components.map((category) => {
            const Icon = category.icon;
            return (
              <Link key={category.href} href={category.href}>
                <Card className="h-full transition-colors hover:bg-gray-50">
                  <CardHeader>
                    <div className="mb-2 flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle>{category.title}</CardTitle>
                    </div>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
