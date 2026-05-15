"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
} from "@/components/ui/avatar";
import { Building2, User, Users } from "lucide-react";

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

export default function AvatarsDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Avatars</h1>
          <p className="mt-2 text-lg text-neutral-600">
            User profile avatars with status indicators, sizes, and fallback
            options designed for Conflux.
          </p>
        </div>

        {/* Sizes */}
        <DemoSection
          title="Sizes"
          description="Six size options from extra small to 2XL for different contexts"
        >
          <div className="flex flex-wrap items-end gap-6">
            <div className="text-center">
              <Avatar size="xs">
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-xs text-neutral-600">XS (6px)</p>
            </div>
            <div className="text-center">
              <Avatar size="sm">
                <AvatarFallback>BO</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-xs text-neutral-600">SM (8px)</p>
            </div>
            <div className="text-center">
              <Avatar size="md">
                <AvatarFallback>CH</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-xs text-neutral-600">MD (10px)</p>
            </div>
            <div className="text-center">
              <Avatar size="lg">
                <AvatarFallback>DI</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-xs text-neutral-600">LG (12px)</p>
            </div>
            <div className="text-center">
              <Avatar size="xl">
                <AvatarFallback>EV</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-xs text-neutral-600">XL (16px)</p>
            </div>
            <div className="text-center">
              <Avatar size="2xl">
                <AvatarFallback>FR</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-xs text-neutral-600">2XL (24px)</p>
            </div>
          </div>
          <CodeBlock
            code={`<Avatar size="xs">...</Avatar>
<Avatar size="sm">...</Avatar>
<Avatar size="md">...</Avatar>
<Avatar size="lg">...</Avatar>
<Avatar size="xl">...</Avatar>
<Avatar size="2xl">...</Avatar>`}
          />
        </DemoSection>

        {/* Status Indicators */}
        <DemoSection
          title="Status Indicators"
          description="Online, offline, busy, and away states for user presence"
        >
          <div className="flex flex-wrap items-center gap-6">
            <div className="text-center">
              <Avatar size="lg" showStatus status="online">
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-sm text-neutral-600">Online</p>
            </div>
            <div className="text-center">
              <Avatar size="lg" showStatus status="busy">
                <AvatarFallback>BO</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-sm text-neutral-600">Busy</p>
            </div>
            <div className="text-center">
              <Avatar size="lg" showStatus status="away">
                <AvatarFallback>CH</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-sm text-neutral-600">Away</p>
            </div>
            <div className="text-center">
              <Avatar size="lg" showStatus status="offline">
                <AvatarFallback>DI</AvatarFallback>
              </Avatar>
              <p className="mt-2 text-sm text-neutral-600">Offline</p>
            </div>
          </div>
          <CodeBlock
            code={`<Avatar size="lg" showStatus status="online">
  <AvatarFallback>AL</AvatarFallback>
</Avatar>`}
          />
        </DemoSection>

        {/* Bordered */}
        <DemoSection
          title="Bordered Variant"
          description="Avatars with ring borders for emphasis or on colored backgrounds"
        >
          <div className="flex flex-wrap items-center gap-6">
            <Avatar size="lg" bordered>
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
            <Avatar size="lg" bordered showStatus status="online">
              <AvatarFallback>BO</AvatarFallback>
            </Avatar>
            <Avatar size="lg" bordered>
              <AvatarFallback>CH</AvatarFallback>
            </Avatar>
          </div>
          <CodeBlock
            code={`<Avatar size="lg" bordered>
  <AvatarFallback>AL</AvatarFallback>
</Avatar>`}
          />
        </DemoSection>

        {/* Gradient Fallbacks */}
        <DemoSection
          title="Gradient Fallbacks"
          description="Vibrant gradient backgrounds when no image is available, matching Conflux brand"
        >
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="lg">
              <AvatarFallback>AL</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>BO</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>CH</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>DI</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>EV</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>FR</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>GR</AvatarFallback>
            </Avatar>
            <Avatar size="lg">
              <AvatarFallback>HE</AvatarFallback>
            </Avatar>
          </div>
          <p className="mt-3 text-sm text-neutral-600">
            Gradients are automatically assigned based on initials for visual
            consistency
          </p>
          <CodeBlock
            code={`<Avatar size="lg">
  <AvatarFallback>AL</AvatarFallback>
</Avatar>`}
          />
        </DemoSection>

        {/* Avatar Groups */}
        <DemoSection
          title="Avatar Groups"
          description="Display multiple users with automatic overflow handling"
        >
          <div className="space-y-6">
            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Default (max 4)
              </p>
              <AvatarGroup max={4}>
                <Avatar size="md" bordered>
                  <AvatarFallback>AL</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>BO</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>CH</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>DI</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>EV</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>FR</AvatarFallback>
                </Avatar>
              </AvatarGroup>
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-neutral-700">
                Custom max (2)
              </p>
              <AvatarGroup max={2}>
                <Avatar size="md" bordered>
                  <AvatarFallback>AL</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>BO</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>CH</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>DI</AvatarFallback>
                </Avatar>
                <Avatar size="md" bordered>
                  <AvatarFallback>EV</AvatarFallback>
                </Avatar>
              </AvatarGroup>
            </div>
          </div>
          <CodeBlock
            code={`<AvatarGroup max={4}>
  <Avatar size="md" bordered>
    <AvatarFallback>AL</AvatarFallback>
  </Avatar>
  {/* More avatars... */}
</AvatarGroup>`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world examples from the platform"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Use Case 1: User Profile Header */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">User Profile Header</h3>
              <div className="flex items-center gap-4">
                <Avatar size="2xl" showStatus status="online" bordered>
                  <AvatarFallback>AL</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="text-lg font-semibold text-neutral-900">
                    Alice Johnson
                  </h4>
                  <p className="text-sm text-neutral-600">Event Organizer</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs text-success-600">
                    <span className="size-2 rounded-full bg-success-500"></span>
                    Online
                  </span>
                </div>
              </div>
            </div>

            {/* Use Case 2: Booking Request */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Booking Request</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar size="md">
                    <AvatarFallback>BO</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">Bob Smith</p>
                    <p className="text-xs text-neutral-600">Client</p>
                  </div>
                </div>
                <p className="text-sm text-neutral-600">
                  Requested booking for Conference Hall A
                </p>
              </div>
            </div>

            {/* Use Case 3: Team Members */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Event Team</h3>
              <div className="flex items-center justify-between">
                <AvatarGroup max={3}>
                  <Avatar size="md" bordered>
                    <AvatarFallback>AL</AvatarFallback>
                  </Avatar>
                  <Avatar size="md" bordered>
                    <AvatarFallback>BO</AvatarFallback>
                  </Avatar>
                  <Avatar size="md" bordered>
                    <AvatarFallback>CH</AvatarFallback>
                  </Avatar>
                  <Avatar size="md" bordered>
                    <AvatarFallback>DI</AvatarFallback>
                  </Avatar>
                  <Avatar size="md" bordered>
                    <AvatarFallback>EV</AvatarFallback>
                  </Avatar>
                </AvatarGroup>
                <button className="text-sm font-medium text-primary-600 hover:text-primary-700">
                  View All
                </button>
              </div>
            </div>

            {/* Use Case 4: Admin/Institution */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">
                Space Administrator
              </h3>
              <div className="flex items-center gap-3">
                <Avatar size="lg" className="bg-gradient-to-br from-primary-500 to-secondary-500">
                  <AvatarFallback>
                    <Building2 className="size-6 text-white" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-neutral-900">
                    Downtown Convention Center
                  </p>
                  <p className="text-sm text-neutral-600">Institution Admin</p>
                </div>
              </div>
            </div>

            {/* Use Case 5: Comments/Messages */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Message Thread</h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <Avatar size="sm" showStatus status="online">
                    <AvatarFallback>AL</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 rounded-lg bg-neutral-100 p-3">
                    <p className="text-xs font-medium">Alice Johnson</p>
                    <p className="mt-1 text-sm">Is the space still available?</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Avatar size="sm" showStatus status="busy">
                    <AvatarFallback>CH</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 rounded-lg bg-neutral-100 p-3">
                    <p className="text-xs font-medium">Charlie Admin</p>
                    <p className="mt-1 text-sm">
                      Yes! Let me send you the details.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Use Case 6: Icon Avatars */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">System Entities</h3>
              <div className="flex gap-4">
                <div className="text-center">
                  <Avatar size="lg" className="bg-primary-100">
                    <AvatarFallback>
                      <User className="size-6 text-primary-600" />
                    </AvatarFallback>
                  </Avatar>
                  <p className="mt-2 text-xs text-neutral-600">Client</p>
                </div>
                <div className="text-center">
                  <Avatar size="lg" className="bg-secondary-100">
                    <AvatarFallback>
                      <Building2 className="size-6 text-secondary-600" />
                    </AvatarFallback>
                  </Avatar>
                  <p className="mt-2 text-xs text-neutral-600">Institution</p>
                </div>
                <div className="text-center">
                  <Avatar size="lg" className="bg-success-100">
                    <AvatarFallback>
                      <Users className="size-6 text-success-600" />
                    </AvatarFallback>
                  </Avatar>
                  <p className="mt-2 text-xs text-neutral-600">Team</p>
                </div>
              </div>
            </div>
          </div>
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <User className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>
              • Always provide meaningful fallback initials (first + last name)
            </li>
            <li>
            </li>
            <li>
              • Status indicators include aria-label for screen readers
            </li>
            <li>
              • Gradient fallbacks ensure visibility and brand consistency
            </li>
            <li>
              • Bordered variants help on colored/gradient backgrounds
            </li>
            <li>
              • Minimum size of SM (32px) recommended for touch interfaces
            </li>
            <li>
              • Avatar groups show overflow count for transparency
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
