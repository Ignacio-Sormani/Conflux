"use client";

import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

export default function SeparatorDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Separator</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Visual dividers for organizing content in Conflux.
          </p>
        </div>

        {/* Basic Separator */}
        <DemoSection
          title="Horizontal Separator"
          description="Default orientation for dividing sections"
        >
          <div className="rounded-lg border-2 border-neutral-200 p-6">
            <p className="text-sm text-neutral-700">Content above the separator</p>
            <Separator className="my-4" />
            <p className="text-sm text-neutral-700">Content below the separator</p>
          </div>
          <CodeBlock code={`<Separator className="my-4" />`} />
        </DemoSection>

        {/* Vertical Separator */}
        <DemoSection
          title="Vertical Separator"
          description="For inline content division"
        >
          <div className="flex h-20 items-center rounded-lg border-2 border-neutral-200 p-6">
            <p className="text-sm text-neutral-700">Left</p>
            <Separator orientation="vertical" className="mx-4" />
            <p className="text-sm text-neutral-700">Middle</p>
            <Separator orientation="vertical" className="mx-4" />
            <p className="text-sm text-neutral-700">Right</p>
          </div>
          <CodeBlock
            code={`<div className="flex h-20 items-center">
  <p>Left</p>
  <Separator orientation="vertical" className="mx-4" />
  <p>Right</p>
</div>`}
          />
        </DemoSection>

        {/* In Navigation */}
        <DemoSection
          title="Navigation Menus"
          description="Separating menu groups"
        >
          <div className="max-w-xs rounded-lg border-2 border-neutral-200 bg-white shadow-sm">
            <div className="p-2">
              <button className="w-full rounded-md p-2 text-left text-sm text-neutral-900 transition-colors hover:bg-neutral-100">
                Profile Settings
              </button>
              <button className="w-full rounded-md p-2 text-left text-sm text-neutral-900 transition-colors hover:bg-neutral-100">
                Notification Preferences
              </button>
              <Separator className="my-2" />
              <button className="w-full rounded-md p-2 text-left text-sm text-neutral-900 transition-colors hover:bg-neutral-100">
                Help & Support
              </button>
              <button className="w-full rounded-md p-2 text-left text-sm text-neutral-900 transition-colors hover:bg-neutral-100">
                Documentation
              </button>
              <Separator className="my-2" />
              <button className="w-full rounded-md p-2 text-left text-sm text-error-600 transition-colors hover:bg-error-50">
                Log Out
              </button>
            </div>
          </div>
          <CodeBlock
            code={`<button>Profile Settings</button>
<button>Notification Preferences</button>
<Separator className="my-2" />
<button>Help & Support</button>
<Separator className="my-2" />
<button>Log Out</button>`}
          />
        </DemoSection>

        {/* In Cards */}
        <DemoSection
          title="Card Sections"
          description="Dividing content within cards"
        >
          <Card>
            <CardHeader>
              <CardTitle>Booking Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-2 font-semibold text-neutral-900">Event Information</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Event Name</span>
                    <span className="font-medium text-neutral-900">Corporate Summit 2026</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Date</span>
                    <span className="font-medium text-neutral-900">March 15, 2026</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="mb-2 font-semibold text-neutral-900">Space Details</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Venue</span>
                    <span className="font-medium text-neutral-900">Grand Conference Hall</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Capacity</span>
                    <span className="font-medium text-neutral-900">500 people</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="mb-2 font-semibold text-neutral-900">Pricing</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Daily Rate</span>
                    <span className="font-medium text-neutral-900">$2,500</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Duration</span>
                    <span className="font-medium text-neutral-900">3 days</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between text-base">
                    <span className="font-semibold text-neutral-900">Total</span>
                    <span className="font-bold text-primary-600">$7,500</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <CodeBlock
            code={`<CardContent>
  <div>Event Information</div>
  <Separator />
  <div>Space Details</div>
  <Separator />
  <div>Pricing</div>
</CardContent>`}
          />
        </DemoSection>

        {/* Profile Header */}
        <DemoSection
          title="Profile Sections"
          description="User profile with separated sections"
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Avatar size="2xl">
                  <AvatarFallback>AC</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-neutral-900">Alice Cooper</h3>
                  <p className="text-sm text-neutral-600">Event Organizer</p>
                  <div className="mt-2 flex gap-2">
                    <Badge variant="default">Premium Member</Badge>
                    <Badge variant="outline">Verified</Badge>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h4 className="mb-3 font-semibold text-neutral-900">About</h4>
                <p className="text-sm leading-relaxed text-neutral-600">
                  Experienced event organizer specializing in corporate conferences,
                  workshops, and team building activities. Over 10 years of experience
                  managing events for Fortune 500 companies.
                </p>
              </div>

              <Separator className="my-6" />

              <div>
                <h4 className="mb-3 font-semibold text-neutral-900">Statistics</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">142</p>
                    <p className="text-xs text-neutral-600">Events Hosted</p>
                  </div>
                  <div className="border-x border-neutral-200">
                    <p className="text-2xl font-bold text-neutral-900">4.9</p>
                    <p className="text-xs text-neutral-600">Avg Rating</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">5</p>
                    <p className="text-xs text-neutral-600">Years Active</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </DemoSection>

        {/* List Items */}
        <DemoSection
          title="List Separators"
          description="Dividing list items"
        >
          <div className="rounded-lg border border-neutral-200">
            <div className="p-4">
              <h4 className="font-semibold text-neutral-900">Recent Bookings</h4>
            </div>
            <Separator />
            <div className="divide-y divide-neutral-200">
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-neutral-900">Corporate Conference</p>
                  <p className="text-sm text-neutral-600">March 15, 2026</p>
                </div>
                <Badge variant="confirmed">Confirmed</Badge>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-neutral-900">Team Workshop</p>
                  <p className="text-sm text-neutral-600">March 20, 2026</p>
                </div>
                <Badge variant="pending">Pending</Badge>
              </div>
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-neutral-900">Product Launch</p>
                  <p className="text-sm text-neutral-600">March 25, 2026</p>
                </div>
                <Badge variant="approved">Approved</Badge>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<div className="divide-y divide-neutral-200">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
</div>

{/* Or with Separator */}
<div>Item 1</div>
<Separator />
<div>Item 2</div>`}
          />
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use to divide sections of logically different content</li>
            <li>• Don't overuse - maintain visual breathing room</li>
            <li>• Vertical separators need a fixed height container</li>
            <li>• Use in menus, lists, cards, and sidebars</li>
            <li>• Add margin/padding for proper spacing (my-4, mx-4)</li>
            <li>• For list items, use divide-y utility instead of individual separators</li>
            <li>• Combine with headings to create clear content hierarchy</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
