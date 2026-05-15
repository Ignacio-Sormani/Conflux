"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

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
      <div className="mb-4">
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

export default function SkeletonDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Skeleton</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Loading placeholders that match your content structure.
          </p>
        </div>

        {/* Basic Skeletons */}
        <DemoSection title="Basic Shapes" description="Text lines and simple shapes">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs text-neutral-500">Full width</p>
              <Skeleton className="h-4 w-full" />
            </div>
            <div className="space-y-2">
              <p className="text-xs text-neutral-500">75% width</p>
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="space-y-2">
              <p className="text-xs text-neutral-500">50% width</p>
              <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="space-y-2">
              <p className="text-xs text-neutral-500">25% width</p>
              <Skeleton className="h-4 w-1/4" />
            </div>
          </div>
          <CodeBlock
            code={`<Skeleton className="h-4 w-full" />
<Skeleton className="h-4 w-3/4" />
<Skeleton className="h-4 w-1/2" />`}
          />
        </DemoSection>

        {/* Avatar Skeletons */}
        <DemoSection title="Avatar Skeletons" description="Circular placeholders">
          <div className="flex flex-wrap items-end gap-6">
            <div className="text-center">
              <Skeleton className="size-12 rounded-full" />
              <p className="mt-2 text-xs text-neutral-600">Medium</p>
            </div>
            <div className="text-center">
              <Skeleton className="size-16 rounded-full" />
              <p className="mt-2 text-xs text-neutral-600">Large</p>
            </div>
            <div className="text-center">
              <Skeleton className="size-20 rounded-full" />
              <p className="mt-2 text-xs text-neutral-600">XL</p>
            </div>
          </div>
          <CodeBlock
            code={`<Skeleton className="size-12 rounded-full" />
<Skeleton className="size-16 rounded-full" />
<Skeleton className="size-20 rounded-full" />`}
          />
        </DemoSection>

        {/* Space Card Loading */}
        <DemoSection
          title="Space Card Loading"
          description="Skeleton for event space cards"
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <Skeleton className="aspect-video w-full rounded-t-xl" />
                <CardHeader>
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                  <Separator className="my-2" />
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-10 w-28 rounded-md" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <CodeBlock
            code={`<Card>
  <Skeleton className="aspect-video w-full rounded-t-xl" />
  <CardHeader>
    <Skeleton className="h-6 w-3/4" />
    <Skeleton className="mt-2 h-4 w-1/2" />
  </CardHeader>
  <CardContent className="space-y-3">
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-10 w-full rounded-md" />
  </CardContent>
</Card>`}
          />
        </DemoSection>

        {/* Booking List Loading */}
        <DemoSection
          title="Booking List Loading"
          description="List items with avatars"
        >
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-lg border border-neutral-200 p-4"
              >
                <Skeleton className="size-12 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
          <CodeBlock
            code={`<div className="flex items-center gap-4">
  <Skeleton className="size-12 rounded-full" />
  <div className="flex-1 space-y-2">
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
  </div>
  <Skeleton className="h-6 w-20 rounded-full" />
</div>`}
          />
        </DemoSection>

        {/* Table Loading */}
        <DemoSection
          title="Table Loading"
          description="Skeleton for data tables"
        >
          <div className="rounded-lg border border-neutral-200 overflow-hidden">
            <div className="border-b border-neutral-200 bg-neutral-50 p-4">
              <div className="flex gap-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-20" />
              </div>
            </div>
            <div className="divide-y divide-neutral-200">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex gap-4 p-4">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          </div>
          <CodeBlock
            code={`<div className="divide-y divide-neutral-200">
  {[1, 2, 3].map((i) => (
    <div key={i} className="flex gap-4 p-4">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-20" />
    </div>
  ))}
</div>`}
          />
        </DemoSection>

        {/* Profile Header */}
        <DemoSection
          title="Profile Header Loading"
          description="User profile skeleton"
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Skeleton className="size-16 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32" />
                  <div className="flex gap-2 mt-2">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </div>
              </div>
              <Separator className="my-6" />
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </div>
            </CardContent>
          </Card>
        </DemoSection>

        {/* Stats Cards Loading */}
        <DemoSection title="Dashboard Stats Loading" description="Metric cards">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-3">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-8 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="size-12 rounded-lg" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DemoSection>

        {/* Before & After Comparison */}
        <DemoSection
          title="Before & After Loading"
          description="Skeleton vs actual content"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Loading State */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Loading State
              </h3>
              <Card>
                <CardHeader className="flex-row items-center gap-4">
                  <Skeleton className="size-12 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-4/6" />
                </CardContent>
              </Card>
            </div>

            {/* Loaded State */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Loaded State
              </h3>
              <Card>
                <CardHeader className="flex-row items-center gap-4">
                  <Avatar size="lg">
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>John Doe</CardTitle>
                    <p className="text-sm text-neutral-600">Event Organizer</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    Experienced event organizer specializing in corporate
                    conferences and team building activities.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </DemoSection>

        {/* Form Loading */}
        <DemoSection title="Form Loading" description="Input field skeletons">
          <Card className="max-w-md">
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-10 w-full rounded-md" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-24 w-full rounded-md" />
              </div>
              <div className="flex gap-3">
                <Skeleton className="h-10 flex-1 rounded-md" />
                <Skeleton className="h-10 flex-1 rounded-md" />
              </div>
            </CardContent>
          </Card>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>
              • <strong>Match content shape:</strong> Skeleton should closely
              resemble final content
            </li>
            <li>
              • <strong>Use similar spacing:</strong> Keep gaps and padding
              consistent
            </li>
            <li>
              • <strong>Subtle animations:</strong> Default pulse animation is
              enough
            </li>
            <li>
              • <strong>Show for async data:</strong> Don't use for instant renders
            </li>
            <li>
              • <strong>Multiple items:</strong> Show 3-5 skeleton items for lists
            </li>
            <li>
              • <strong>Avoid shimmer overload:</strong> Too much animation is
              distracting
            </li>
            <li>
              • <strong>Consider progressive loading:</strong> Load sections
              independently
            </li>
            <li>
              • <strong>Rounded corners:</strong> Match your component's border
              radius
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
