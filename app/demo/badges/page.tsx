"use client";

import { Badge } from "@/components/ui/badge";
import {
  Check,
  Clock,
  X,
  AlertCircle,
  Star,
  Flame,
  Calendar,
  MapPin,
  Users,
  DollarSign,
  Zap,
  Award,
} from "lucide-react";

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

export default function BadgesDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Badges</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Status indicators, labels, and tags designed for the Conflux booking
            platform.
          </p>
        </div>

        {/* Base Variants */}
        <DemoSection
          title="Base Variants"
          description="Primary badge styles for general use"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="default">Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="ghost">Ghost</Badge>
          </div>
          <CodeBlock
            code={`<Badge variant="default">Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="ghost">Ghost</Badge>`}
          />
        </DemoSection>

        {/* Semantic Variants */}
        <DemoSection
          title="Semantic Variants"
          description="Status badges for success, warning, error, and info states"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="info">Info</Badge>
          </div>
          <CodeBlock
            code={`<Badge variant="success">Success</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="error">Error</Badge>
<Badge variant="info">Info</Badge>`}
          />
        </DemoSection>

        {/* Conflux Status Variants */}
        <DemoSection
          title="Conflux Status Variants"
          description="Specific status badges for bookings and events"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="draft">Draft</Badge>
            <Badge variant="pending">Pending</Badge>
            <Badge variant="approved">Approved</Badge>
            <Badge variant="confirmed">Confirmed</Badge>
            <Badge variant="completed">Completed</Badge>
            <Badge variant="rejected">Rejected</Badge>
            <Badge variant="cancelled">Cancelled</Badge>
          </div>
          <CodeBlock
            code={`<Badge variant="pending">Pending</Badge>
<Badge variant="approved">Approved</Badge>
<Badge variant="confirmed">Confirmed</Badge>
<Badge variant="completed">Completed</Badge>`}
          />
        </DemoSection>

        {/* Outline Semantic Variants */}
        <DemoSection
          title="Outline Semantic Variants"
          description="Outlined versions of semantic badges for subtle emphasis"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline-success">Success</Badge>
            <Badge variant="outline-warning">Warning</Badge>
            <Badge variant="outline-error">Error</Badge>
            <Badge variant="outline-info">Info</Badge>
          </div>
          <CodeBlock
            code={`<Badge variant="outline-success">Success</Badge>
<Badge variant="outline-warning">Warning</Badge>`}
          />
        </DemoSection>

        {/* Sizes */}
        <DemoSection
          title="Sizes"
          description="Three size options for different contexts"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge size="sm" variant="default">
              Small
            </Badge>
            <Badge size="md" variant="default">
              Medium
            </Badge>
            <Badge size="lg" variant="default">
              Large
            </Badge>
          </div>
          <CodeBlock
            code={`<Badge size="sm">Small</Badge>
<Badge size="md">Medium</Badge>
<Badge size="lg">Large</Badge>`}
          />
        </DemoSection>

        {/* With Dot Indicator */}
        <DemoSection
          title="With Dot Indicator"
          description="Add a dot for live status or active states"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="success" dot>
              Active
            </Badge>
            <Badge variant="warning" dot>
              Pending
            </Badge>
            <Badge variant="error" dot>
              Offline
            </Badge>
            <Badge variant="info" dot>
              In Progress
            </Badge>
            <Badge variant="confirmed" dot>
              Live Booking
            </Badge>
          </div>
          <CodeBlock
            code={`<Badge variant="success" dot>Active</Badge>
<Badge variant="warning" dot>Pending</Badge>`}
          />
        </DemoSection>

        {/* With Icons */}
        <DemoSection
          title="With Icons"
          description="Add icons for enhanced visual communication"
        >
          <div className="space-y-4">
            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Status Icons
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="success" icon={<Check />}>
                  Approved
                </Badge>
                <Badge variant="pending" icon={<Clock />}>
                  Pending
                </Badge>
                <Badge variant="error" icon={<X />}>
                  Rejected
                </Badge>
                <Badge variant="warning" icon={<AlertCircle />}>
                  Review Required
                </Badge>
              </div>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Contextual Icons
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="default" icon={<Calendar />}>
                  Event
                </Badge>
                <Badge variant="secondary" icon={<MapPin />}>
                  Location
                </Badge>
                <Badge variant="outline" icon={<Users />}>
                  Team
                </Badge>
                <Badge variant="ghost" icon={<Star />}>
                  Featured
                </Badge>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<Badge variant="success" icon={<Check />}>Approved</Badge>
<Badge variant="pending" icon={<Clock />}>Pending</Badge>`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world badge examples from the platform"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Booking Card */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Booking Card</h3>
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">Conference Hall A</h4>
                    <p className="text-sm text-neutral-600">
                      Corporate Event - Dec 15, 2024
                    </p>
                  </div>
                  <Badge variant="confirmed" dot>
                    Confirmed
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" size="sm" icon={<Users />}>
                    120 guests
                  </Badge>
                  <Badge variant="outline" size="sm" icon={<DollarSign />}>
                    $2,500
                  </Badge>
                  <Badge variant="outline" size="sm" icon={<Calendar />}>
                    Full Day
                  </Badge>
                </div>
              </div>
            </div>

            {/* Space Listing */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Space Listing</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium">Grand Ballroom</h4>
                  <Badge variant="success" size="sm" icon={<Star />}>
                    Premium
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="ghost" size="sm">
                    Wedding
                  </Badge>
                  <Badge variant="ghost" size="sm">
                    Conference
                  </Badge>
                  <Badge variant="ghost" size="sm">
                    Corporate
                  </Badge>
                  <Badge variant="default" size="sm" icon={<Flame />}>
                    Popular
                  </Badge>
                </div>
              </div>
            </div>

            {/* Admin Dashboard */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Request Queue</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Budget Request #1234</span>
                  <Badge variant="pending" icon={<Clock />}>
                    Pending Review
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Booking Request #5678</span>
                  <Badge variant="approved" icon={<Check />}>
                    Approved
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Space Modification #9012</span>
                  <Badge variant="rejected" icon={<X />}>
                    Rejected
                  </Badge>
                </div>
              </div>
            </div>

            {/* Event Status */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Event Timeline</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Planning</span>
                  <Badge variant="draft">Draft</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Confirmed</span>
                  <Badge variant="confirmed" dot>
                    Active
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Ongoing</span>
                  <Badge variant="info" icon={<Zap />} dot>
                    In Progress
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Finished</span>
                  <Badge variant="completed" icon={<Award />}>
                    Completed
                  </Badge>
                </div>
              </div>
            </div>

            {/* Filters / Tags */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Active Filters</h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" size="sm">
                  Capacity: 100+
                </Badge>
                <Badge variant="outline" size="sm">
                  <MapPin className="size-3" />
                  Downtown
                </Badge>
                <Badge variant="outline" size="sm">
                  Available Today
                </Badge>
                <Badge variant="outline" size="sm">
                  Price: $1000-$2000
                </Badge>
              </div>
            </div>

            {/* Notifications */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Notifications</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Badge variant="info" size="sm" icon={<AlertCircle />}>
                    New
                  </Badge>
                  <p className="flex-1 text-sm">
                    New booking request for Conference Room B
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Badge variant="success" size="sm" icon={<Check />}>
                    Done
                  </Badge>
                  <p className="flex-1 text-sm">Payment received for Event #123</p>
                </div>
                <div className="flex items-start gap-3">
                  <Badge variant="warning" size="sm" icon={<Clock />}>
                    Urgent
                  </Badge>
                  <p className="flex-1 text-sm">
                    Booking expires in 2 hours
                  </p>
                </div>
              </div>
            </div>
          </div>
        </DemoSection>

        {/* Status Color Reference */}
        <DemoSection
          title="Status Color Reference"
          description="Complete mapping of Conflux booking and event statuses"
        >
          <div className="overflow-hidden rounded-lg border-2 border-neutral-200">
            <table className="w-full">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900">
                    Badge
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-neutral-900">
                    Usage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Draft</td>
                  <td className="px-6 py-4">
                    <Badge variant="draft">Draft</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Event or booking not yet submitted
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Pending</td>
                  <td className="px-6 py-4">
                    <Badge variant="pending">Pending</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Awaiting admin approval
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Approved</td>
                  <td className="px-6 py-4">
                    <Badge variant="approved">Approved</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Admin approved, pending confirmation
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Confirmed</td>
                  <td className="px-6 py-4">
                    <Badge variant="confirmed">Confirmed</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Booking confirmed and paid
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Completed</td>
                  <td className="px-6 py-4">
                    <Badge variant="completed">Completed</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Event finished successfully
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Rejected</td>
                  <td className="px-6 py-4">
                    <Badge variant="rejected">Rejected</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Request denied by admin
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-medium">Cancelled</td>
                  <td className="px-6 py-4">
                    <Badge variant="cancelled">Cancelled</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    Booking cancelled by user or admin
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <AlertCircle className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>
              • Color alone shouldn't convey meaning - use icons or text too
            </li>
            <li>
              • All color combinations meet WCAG AA contrast requirements
            </li>
            <li>• Dot indicators are marked aria-hidden (decorative)</li>
            <li>
              • Status badges should include descriptive text, not just colors
            </li>
            <li>
              • Use semantic variants (success/warning/error) consistently across
              the app
            </li>
            <li>
              • Outline variants work better on colored backgrounds
            </li>
            <li>• Keep badge text concise (1-3 words maximum)</li>
            <li>
              • For interactive badges, consider using buttons instead
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
