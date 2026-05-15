"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Building2, Settings, Users } from "lucide-react";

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

export default function TabsDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Tabs</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Tabbed interfaces for organizing related content in Conflux.
          </p>
        </div>

        {/* Basic Tabs */}
        <DemoSection title="Basic Tabs" description="Simple tabbed interface">
          <Tabs defaultValue="bookings">
            <TabsList>
              <TabsTrigger value="bookings">Bookings</TabsTrigger>
              <TabsTrigger value="spaces">Spaces</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="bookings" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Your Bookings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    View and manage your event space bookings.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="spaces" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Available Spaces</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    Browse all available event spaces.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="settings" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    Configure your account preferences.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          <CodeBlock
            code={`<Tabs defaultValue="bookings">
  <TabsList>
    <TabsTrigger value="bookings">Bookings</TabsTrigger>
    <TabsTrigger value="spaces">Spaces</TabsTrigger>
  </TabsList>
  <TabsContent value="bookings">
    Content for bookings tab
  </TabsContent>
  <TabsContent value="spaces">
    Content for spaces tab
  </TabsContent>
</Tabs>`}
          />
        </DemoSection>

        {/* Tabs with Icons */}
        <DemoSection title="Tabs with Icons" description="Enhanced visual hierarchy">
          <Tabs defaultValue="events">
            <TabsList>
              <TabsTrigger value="events" className="gap-2">
                <Calendar className="h-4 w-4" />
                Events
              </TabsTrigger>
              <TabsTrigger value="venues" className="gap-2">
                <Building2 className="h-4 w-4" />
                Venues
              </TabsTrigger>
              <TabsTrigger value="team" className="gap-2">
                <Users className="h-4 w-4" />
                Team
              </TabsTrigger>
              <TabsTrigger value="config" className="gap-2">
                <Settings className="h-4 w-4" />
                Config
              </TabsTrigger>
            </TabsList>
            <TabsContent value="events" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-neutral-600">
                    Manage your upcoming events and bookings.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="venues" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-neutral-600">
                    Browse and manage event venues.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="team" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-neutral-600">
                    Manage team members and permissions.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="config" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-neutral-600">
                    Configure application settings.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          <CodeBlock
            code={`<TabsTrigger value="events" className="gap-2">
  <Calendar className="h-4 w-4" />
  Events
</TabsTrigger>`}
          />
        </DemoSection>

        {/* Tabs with Badges */}
        <DemoSection title="Tabs with Badges" description="Show counts and notifications">
          <Tabs defaultValue="pending">
            <TabsList>
              <TabsTrigger value="pending" className="gap-2">
                Pending
                <Badge variant="default" className="ml-1">
                  5
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="confirmed" className="gap-2">
                Confirmed
                <Badge variant="confirmed" className="ml-1">
                  12
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="completed" className="gap-2">
                Completed
                <Badge variant="outline" className="ml-1">
                  48
                </Badge>
              </TabsTrigger>
            </TabsList>
            <TabsContent value="pending" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Pending Bookings (5)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    Bookings awaiting confirmation or approval.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="confirmed" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Confirmed Bookings (12)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    Active confirmed bookings for upcoming events.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="completed" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Completed Bookings (48)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-600">
                    Past events and completed bookings.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          <CodeBlock
            code={`<TabsTrigger value="pending" className="gap-2">
  Pending
  <Badge variant="default" className="ml-1">5</Badge>
</TabsTrigger>`}
          />
        </DemoSection>

        {/* Complete Example */}
        <DemoSection title="Complete Admin Dashboard">
          <Card>
            <CardHeader>
              <CardTitle>Booking Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="active">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="active">Active</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                </TabsList>
                <TabsContent value="active" className="mt-6 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between rounded-lg border border-neutral-200 p-4"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900">
                          Grand Conference Hall
                        </h4>
                        <p className="text-sm text-neutral-600">
                          March {i + 14}, 2026 • 9:00 AM - 5:00 PM
                        </p>
                      </div>
                      <Badge variant="confirmed">Active</Badge>
                    </div>
                  ))}
                </TabsContent>
                <TabsContent value="pending" className="mt-6 space-y-4">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between rounded-lg border border-neutral-200 p-4"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900">
                          Ocean View Ballroom
                        </h4>
                        <p className="text-sm text-neutral-600">
                          April {i + 5}, 2026 • Awaiting approval
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          Reject
                        </Button>
                        <Button size="sm">Approve</Button>
                      </div>
                    </div>
                  ))}
                </TabsContent>
                <TabsContent value="history" className="mt-6">
                  <p className="py-8 text-center text-sm text-neutral-600">
                    48 completed bookings in the past 6 months
                  </p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Keep tabs to 3-5 maximum for better UX</li>
            <li>• Use clear, concise labels for tab triggers</li>
            <li>• Add icons or badges to enhance understanding</li>
            <li>• Default to the most commonly used tab</li>
            <li>• Organize related content under each tab</li>
            <li>• Avoid nested tabs (tabs within tabs)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
