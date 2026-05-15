"use client";

import { Button } from "@/components/ui/button";
import {
  Calendar,
  Download,
  Heart,
  MapPin,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useState } from "react";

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

export default function ButtonsDemo() {
  const [loading, setLoading] = useState(false);

  const handleLoadingDemo = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Buttons</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Interactive button components with multiple variants, sizes, and states
            designed for the Conflux platform.
          </p>
        </div>

        {/* Variants */}
        <DemoSection
          title="Variants"
          description="Different visual styles for various actions and contexts"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="default">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="gradient">Gradient</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="outline-secondary">Outline Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="success">Success</Button>
            <Button variant="link">Link</Button>
          </div>
          <CodeBlock
            code={`<Button variant="default">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="gradient">Gradient</Button>
<Button variant="outline">Outline</Button>
<Button variant="destructive">Destructive</Button>`}
          />
        </DemoSection>

        {/* Sizes */}
        <DemoSection
          title="Sizes"
          description="Five size options to fit different UI contexts"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button size="xs" variant="gradient">
              Extra Small
            </Button>
            <Button size="sm" variant="gradient">
              Small
            </Button>
            <Button size="default" variant="gradient">
              Default
            </Button>
            <Button size="lg" variant="gradient">
              Large
            </Button>
            <Button size="xl" variant="gradient">
              Extra Large
            </Button>
          </div>
          <CodeBlock
            code={`<Button size="xs">Extra Small</Button>
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="xl">Extra Large</Button>`}
          />
        </DemoSection>

        {/* With Icons - Left */}
        <DemoSection
          title="Icons - Left Position"
          description="Icons positioned before text for common actions"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button iconLeft={<Plus />}>Add Space</Button>
            <Button variant="secondary" iconLeft={<Calendar />}>
              Book Now
            </Button>
            <Button variant="gradient" iconLeft={<Search />}>
              Find Spaces
            </Button>
            <Button variant="outline" iconLeft={<Download />}>
              Export
            </Button>
            <Button variant="ghost" iconLeft={<Settings />}>
              Settings
            </Button>
          </div>
          <CodeBlock
            code={`<Button iconLeft={<Plus />}>Add Space</Button>
<Button variant="secondary" iconLeft={<Calendar />}>Book Now</Button>
<Button variant="gradient" iconLeft={<Search />}>Find Spaces</Button>`}
          />
        </DemoSection>

        {/* With Icons - Right */}
        <DemoSection
          title="Icons - Right Position"
          description="Icons positioned after text for forward actions"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button iconRight={<Send />}>Submit Request</Button>
            <Button variant="secondary" iconRight={<Upload />}>
              Upload Photos
            </Button>
            <Button variant="gradient" iconRight={<Calendar />}>
              Schedule Event
            </Button>
            <Button variant="outline" iconRight={<Users />}>
              Invite Team
            </Button>
          </div>
          <CodeBlock
            code={`<Button iconRight={<Send />}>Submit Request</Button>
<Button variant="secondary" iconRight={<Upload />}>Upload Photos</Button>`}
          />
        </DemoSection>

        {/* Icon Only */}
        <DemoSection
          title="Icon Only"
          description="Compact icon buttons for toolbars and tight spaces"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button size="icon" variant="default">
                <Heart />
              </Button>
              <Button size="icon" variant="secondary">
                <MapPin />
              </Button>
              <Button size="icon" variant="gradient">
                <Search />
              </Button>
              <Button size="icon" variant="outline">
                <Settings />
              </Button>
              <Button size="icon" variant="ghost">
                <Plus />
              </Button>
              <Button size="icon" variant="destructive">
                <Trash2 />
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="icon-sm" variant="outline">
                <Plus />
              </Button>
              <Button size="icon" variant="outline">
                <Plus />
              </Button>
              <Button size="icon-lg" variant="outline">
                <Plus />
              </Button>
            </div>
          </div>
          <CodeBlock
            code={`<Button size="icon" variant="gradient">
  <Search />
</Button>
<Button size="icon-sm" variant="outline">
  <Plus />
</Button>`}
          />
        </DemoSection>

        {/* States */}
        <DemoSection
          title="States"
          description="Loading, disabled, and interactive states"
        >
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Loading State
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button loading>Processing...</Button>
                <Button variant="secondary" loading>
                  Saving...
                </Button>
                <Button variant="gradient" loading>
                  Booking...
                </Button>
                <Button
                  variant="outline"
                  loading={loading}
                  onClick={handleLoadingDemo}
                >
                  {loading ? "Loading..." : "Try Loading"}
                </Button>
              </div>
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Disabled State
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button disabled>Disabled</Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
                <Button variant="gradient" disabled>
                  Disabled
                </Button>
                <Button variant="outline" disabled>
                  Disabled
                </Button>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<Button loading>Processing...</Button>
<Button disabled>Disabled</Button>`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world button examples from the platform"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Card 1 */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Space Listing Card</h3>
              <div className="space-y-3">
                <Button variant="gradient" className="w-full" iconLeft={<Calendar />}>
                  Book This Space
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    Details
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Heart />
                  </Button>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Admin Actions</h3>
              <div className="space-y-3">
                <Button variant="default" className="w-full" iconLeft={<Plus />}>
                  Add New Space
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" iconLeft={<Download />}>
                    Export
                  </Button>
                  <Button variant="outline" className="flex-1" iconLeft={<Settings />}>
                    Settings
                  </Button>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Booking Actions</h3>
              <div className="space-y-3">
                <Button variant="success" className="w-full" iconLeft={<Save />}>
                  Approve Booking
                </Button>
                <Button variant="destructive" className="w-full" iconLeft={<Trash2 />}>
                  Reject Booking
                </Button>
              </div>
            </div>

            {/* Card 4 */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Search & Filter</h3>
              <div className="space-y-3">
                <Button variant="gradient" className="w-full" iconLeft={<Search />}>
                  Search All Spaces
                </Button>
                <Button variant="ghost" className="w-full">
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        </DemoSection>

        {/* Color Combinations */}
        <DemoSection
          title="Brand Color Showcase"
          description="Demonstrating Conflux's vibrant cyan and violet palette"
        >
          <div className="grid gap-6 rounded-xl bg-gradient-to-br from-primary-50 to-secondary-50 p-8 md:grid-cols-3">
            <div className="text-center">
              <p className="mb-3 text-sm font-medium text-neutral-700">Primary Cyan</p>
              <div className="space-y-2">
                <Button variant="default" className="w-full">
                  Default
                </Button>
                <Button variant="outline" className="w-full">
                  Outline
                </Button>
              </div>
            </div>
            <div className="text-center">
              <p className="mb-3 text-sm font-medium text-neutral-700">Secondary Violet</p>
              <div className="space-y-2">
                <Button variant="secondary" className="w-full">
                  Default
                </Button>
                <Button variant="outline-secondary" className="w-full">
                  Outline
                </Button>
              </div>
            </div>
            <div className="text-center">
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Gradient Magic
              </p>
              <div className="space-y-2">
                <Button variant="gradient" className="w-full">
                  Primary
                </Button>
                <Button variant="gradient" className="w-full" size="lg">
                  Large
                </Button>
              </div>
            </div>
          </div>
        </DemoSection>

        {/* Full Width */}
        <DemoSection
          title="Full Width Buttons"
          description="Buttons that span the full width of their container"
        >
          <div className="max-w-md space-y-3">
            <Button variant="gradient" className="w-full" iconLeft={<Calendar />}>
              Book Your Event Space Now
            </Button>
            <Button variant="outline" className="w-full">
              Browse All Spaces
            </Button>
            <Button variant="ghost" className="w-full">
              Cancel
            </Button>
          </div>
          <CodeBlock code={`<Button variant="gradient" className="w-full">Full Width</Button>`} />
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <Settings className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• All buttons include proper focus states with visible ring indicators</li>
            <li>• Color contrast ratios meet WCAG AA standards (4.5:1 minimum)</li>
            <li>• Loading states prevent double-submission with disabled state</li>
            <li>• Icon-only buttons should include aria-label for screen readers</li>
            <li>• Gradient buttons reserved for primary CTAs to maintain hierarchy</li>
            <li>
              • Touch targets minimum 44x44px for mobile (use size="default" or larger)
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
