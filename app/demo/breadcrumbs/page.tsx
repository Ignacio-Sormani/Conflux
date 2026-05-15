"use client";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "@/components/ui/breadcrumb";
import {
  Building2,
  Calendar,
  Home,
  LayoutGrid,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";

function DemoSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-12">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-neutral-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-neutral-600">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-lg bg-neutral-900 p-4 text-sm text-neutral-100">
      <code>{code}</code>
    </pre>
  );
}

export default function BreadcrumbsDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Breadcrumbs</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Navigation breadcrumbs to show hierarchical page structure and
            improve user orientation.
          </p>
        </div>

        {/* Basic Usage */}
        <DemoSection
          title="Basic Breadcrumb"
          description="Simple breadcrumb navigation with default chevron separator"
        >
          <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/spaces">Spaces</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Conference Hall A</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <CodeBlock
            code={`<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink asChild>
        <Link href="/">Home</Link>
      </BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Current Page</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>`}
          />
        </DemoSection>

        {/* Separators */}
        <DemoSection
          title="Separator Variants"
          description="Different separator styles for various visual preferences"
        >
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Chevron (Default)
              </p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb separator="chevron">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Spaces</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">Slash</p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb separator="slash">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Spaces</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">Dot</p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb separator="dot">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Spaces</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Custom Separator
              </p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator>
                      <span className="text-primary-400">→</span>
                    </BreadcrumbSeparator>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator>
                      <span className="text-primary-400">→</span>
                    </BreadcrumbSeparator>
                    <BreadcrumbItem>
                      <BreadcrumbPage>Spaces</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<Breadcrumb separator="slash">
  <BreadcrumbList>
    {/* items */}
  </BreadcrumbList>
</Breadcrumb>

{/* Or custom separator */}
<BreadcrumbSeparator>
  <span>→</span>
</BreadcrumbSeparator>`}
          />
        </DemoSection>

        {/* Sizes */}
        <DemoSection
          title="Size Variants"
          description="Three size options for different UI contexts"
        >
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">Small</p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb size="sm">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/spaces">Spaces</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Details</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Medium (Default)
              </p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb size="md">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/spaces">Spaces</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Details</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">Large</p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb size="lg">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/spaces">Spaces</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Details</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<Breadcrumb size="sm">...</Breadcrumb>
<Breadcrumb size="md">...</Breadcrumb>
<Breadcrumb size="lg">...</Breadcrumb>`}
          />
        </DemoSection>

        {/* With Icons */}
        <DemoSection
          title="With Icons"
          description="Add icons to breadcrumb items for better visual hierarchy"
        >
          <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">
                    <Home className="size-4" />
                    Home
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/admin">
                    <LayoutGrid className="size-4" />
                    Admin
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/admin/spaces">
                    <Building2 className="size-4" />
                    Spaces
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>
                    <Settings className="size-4" />
                    Settings
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <CodeBlock
            code={`<BreadcrumbItem>
  <BreadcrumbLink href="/">
    <Home className="size-4" />
    Home
  </BreadcrumbLink>
</BreadcrumbItem>`}
          />
        </DemoSection>

        {/* Ellipsis for Long Paths */}
        <DemoSection
          title="Collapsed with Ellipsis"
          description="For very long paths, use ellipsis to collapse middle items"
        >
          <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">
                    <Home className="size-4" />
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbEllipsis />
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/admin/spaces">Spaces</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/admin/spaces/conference-hall-a">
                    Conference Hall A
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <CodeBlock
            code={`<BreadcrumbItem>
  <BreadcrumbEllipsis />
</BreadcrumbItem>`}
          />
        </DemoSection>

        {/* Color Variants */}
        <DemoSection
          title="Color Variants"
          description="Brand color variants for different sections"
        >
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Default (Neutral)
              </p>
              <div className="rounded-lg border-2 border-neutral-200 bg-neutral-50 p-6">
                <Breadcrumb variant="default">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/spaces">Spaces</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Conference Hall</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Primary (Cyan)
              </p>
              <div className="rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
                <Breadcrumb variant="primary">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/bookings">Bookings</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>New Booking</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Secondary (Violet)
              </p>
              <div className="rounded-lg border-2 border-secondary-200 bg-secondary-50 p-6">
                <Breadcrumb variant="secondary">
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/events">Events</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Tech Conference 2024</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<Breadcrumb variant="primary">...</Breadcrumb>
<Breadcrumb variant="secondary">...</Breadcrumb>`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world breadcrumb examples from different platform sections"
        >
          <div className="space-y-6">
            {/* Client - Booking Flow */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">
                Client - Booking Flow
              </h3>
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/">
                      <Home className="size-4" />
                      Home
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/spaces">
                      <Building2 className="size-4" />
                      Browse Spaces
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/spaces/conference-hall-a">
                      Conference Hall A
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      <Calendar className="size-4" />
                      Book Now
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {/* Admin - Space Management */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">
                Admin - Space Management
              </h3>
              <Breadcrumb variant="primary">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">
                      <LayoutGrid className="size-4" />
                      Dashboard
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/spaces">
                      <Building2 className="size-4" />
                      Spaces
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/spaces/conference-hall-a">
                      Conference Hall A
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Edit Details</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {/* SuperAdmin - Institution Management */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">
                SuperAdmin - Institution Management
              </h3>
              <Breadcrumb variant="secondary">
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/superadmin">
                      <LayoutGrid className="size-4" />
                      SuperAdmin
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/superadmin/institutions">
                      <Building2 className="size-4" />
                      Institutions
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/superadmin/institutions/downtown-center">
                      Downtown Center
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>
                      <Users className="size-4" />
                      Manage Users
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            {/* Mobile Responsive Example */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">
                Mobile - Collapsed Path
              </h3>
              <Breadcrumb size="sm">
                <BreadcrumbList>
                  <BreadcrumbItem className="hidden md:block">
                    <BreadcrumbLink href="/">
                      <Home className="size-4" />
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden md:block" />
                  <BreadcrumbItem>
                    <BreadcrumbEllipsis />
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/bookings">
                      Bookings
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Details</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <p className="mt-3 text-xs text-neutral-600">
                On mobile, early items are hidden and replaced with ellipsis
              </p>
            </div>
          </div>
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <Settings className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>
              • Breadcrumbs include proper ARIA navigation landmark (nav with
              aria-label="breadcrumb")
            </li>
            <li>
              • Current page uses aria-current="page" for screen readers
            </li>
            <li>
              • Separators are marked with aria-hidden to avoid announcement
            </li>
            <li>• Keep breadcrumb paths short (3-5 levels maximum)</li>
            <li>
              • Use ellipsis for very deep paths to maintain readability
            </li>
            <li>
              • Mobile: Hide early items or use ellipsis to save space
            </li>
            <li>
              • Icons help but should complement text, not replace it
            </li>
            <li>
              • Color variants help distinguish different platform sections
            </li>
            <li>
              • Hover states on links provide clear interaction feedback
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
