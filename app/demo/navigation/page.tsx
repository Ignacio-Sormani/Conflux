"use client";

import { useState } from "react";
import { NavigationMenu, NavigationItem } from "@/components/ui/navigation-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Home,
  Calendar,
  Building2,
  Users,
  Settings,
  ChevronRight,
  Check,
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

export default function NavigationDemo() {
  const [activeTab, setActiveTab] = useState("bookings");

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Navigation</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Simple navigation menus and list items for Conflux.
          </p>
        </div>

        {/* Horizontal Navigation */}
        <DemoSection
          title="Horizontal Navigation"
          description="Simple navigation menu for main sections"
        >
          <div className="rounded-lg border-2 border-neutral-200 p-6">
            <NavigationMenu>
              <NavigationItem href="/spaces" active>
                Spaces
              </NavigationItem>
              <NavigationItem href="/bookings">Bookings</NavigationItem>
              <NavigationItem href="/events">Events</NavigationItem>
              <NavigationItem href="/settings">Settings</NavigationItem>
            </NavigationMenu>
          </div>
          <CodeBlock
            code={`<NavigationMenu>
  <NavigationItem href="/spaces" active>
    Spaces
  </NavigationItem>
  <NavigationItem href="/bookings">
    Bookings
  </NavigationItem>
  <NavigationItem href="/events">
    Events
  </NavigationItem>
</NavigationMenu>`}
          />
        </DemoSection>

        {/* Navigation with Icons */}
        <DemoSection
          title="Navigation with Icons"
          description="Add icons for better visual hierarchy"
        >
          <div className="rounded-lg border-2 border-neutral-200 p-6">
            <NavigationMenu className="gap-4">
              <NavigationItem href="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </NavigationItem>
              <NavigationItem href="/bookings" active className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Bookings
              </NavigationItem>
              <NavigationItem href="/spaces" className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Spaces
              </NavigationItem>
              <NavigationItem href="/users" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Users
              </NavigationItem>
            </NavigationMenu>
          </div>
          <CodeBlock
            code={`<NavigationItem href="/bookings" active className="flex items-center gap-2">
  <Calendar className="h-4 w-4" />
  Bookings
</NavigationItem>`}
          />
        </DemoSection>

        {/* Tab Navigation */}
        <DemoSection
          title="Tab Navigation"
          description="Tabs for switching between views"
        >
          <div className="rounded-lg border-2 border-neutral-200">
            <div className="border-b border-neutral-200 px-6">
              <div className="-mb-px flex gap-6">
                <button
                  onClick={() => setActiveTab("bookings")}
                  className={cn(
                    "border-b-2 px-1 py-4 text-sm font-medium transition-colors",
                    activeTab === "bookings"
                      ? "border-primary-500 text-primary-600"
                      : "border-transparent text-neutral-600 hover:text-neutral-900"
                  )}
                >
                  Bookings
                </button>
                <button
                  onClick={() => setActiveTab("requests")}
                  className={cn(
                    "border-b-2 px-1 py-4 text-sm font-medium transition-colors",
                    activeTab === "requests"
                      ? "border-primary-500 text-primary-600"
                      : "border-transparent text-neutral-600 hover:text-neutral-900"
                  )}
                >
                  Requests
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={cn(
                    "border-b-2 px-1 py-4 text-sm font-medium transition-colors",
                    activeTab === "history"
                      ? "border-primary-500 text-primary-600"
                      : "border-transparent text-neutral-600 hover:text-neutral-900"
                  )}
                >
                  History
                </button>
              </div>
            </div>
            <div className="p-6">
              <p className="text-sm text-neutral-600">
                Content for: <span className="font-medium">{activeTab}</span>
              </p>
            </div>
          </div>
          <CodeBlock
            code={`const [activeTab, setActiveTab] = useState("bookings");

<button
  onClick={() => setActiveTab("bookings")}
  className={cn(
    "border-b-2 px-1 py-4 text-sm font-medium",
    activeTab === "bookings"
      ? "border-primary-500 text-primary-600"
      : "border-transparent text-neutral-600"
  )}
>
  Bookings
</button>`}
          />
        </DemoSection>

        {/* List Items */}
        <DemoSection
          title="List Items"
          description="Simple lists with hover states"
        >
          <div className="space-y-6">
            {/* Simple List */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Simple List
              </h3>
              <div className="rounded-lg border border-neutral-200">
                <div className="divide-y divide-neutral-200">
                  <div className="flex items-center justify-between p-4 transition-colors hover:bg-neutral-50">
                    <span className="text-sm font-medium">Conference Hall A</span>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </div>
                  <div className="flex items-center justify-between p-4 transition-colors hover:bg-neutral-50">
                    <span className="text-sm font-medium">Grand Ballroom</span>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </div>
                  <div className="flex items-center justify-between p-4 transition-colors hover:bg-neutral-50">
                    <span className="text-sm font-medium">Outdoor Garden</span>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* List with Details */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                List with Details
              </h3>
              <div className="rounded-lg border border-neutral-200">
                <div className="divide-y divide-neutral-200">
                  <div className="flex items-center gap-4 p-4 transition-colors hover:bg-neutral-50">
                    <Avatar size="md">
                      <AvatarFallback>CH</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">
                        Conference Hall A
                      </p>
                      <p className="text-sm text-neutral-600">200 capacity</p>
                    </div>
                    <Badge variant="confirmed" size="sm">
                      Available
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 p-4 transition-colors hover:bg-neutral-50">
                    <Avatar size="md">
                      <AvatarFallback>GB</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">
                        Grand Ballroom
                      </p>
                      <p className="text-sm text-neutral-600">500 capacity</p>
                    </div>
                    <Badge variant="pending" size="sm">
                      Booked
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 p-4 transition-colors hover:bg-neutral-50">
                    <Avatar size="md">
                      <AvatarFallback>OG</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">
                        Outdoor Garden
                      </p>
                      <p className="text-sm text-neutral-600">150 capacity</p>
                    </div>
                    <Badge variant="confirmed" size="sm">
                      Available
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`<div className="divide-y divide-neutral-200">
  <div className="p-4 hover:bg-neutral-50">
    <span className="text-sm font-medium">
      Conference Hall A
    </span>
  </div>
</div>`}
          />
        </DemoSection>

        {/* Selectable List */}
        <DemoSection
          title="Selectable List"
          description="List items with selection state"
        >
          <div className="rounded-lg border border-neutral-200">
            <div className="divide-y divide-neutral-200">
              <button className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-neutral-50">
                <div className="flex size-5 items-center justify-center rounded border-2 border-primary-500 bg-primary-500">
                  <Check className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">WiFi Access</p>
                  <p className="text-xs text-neutral-600">High-speed internet</p>
                </div>
              </button>
              <button className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-neutral-50">
                <div className="size-5 rounded border-2 border-neutral-300" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Parking</p>
                  <p className="text-xs text-neutral-600">On-site parking available</p>
                </div>
              </button>
              <button className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-neutral-50">
                <div className="flex size-5 items-center justify-center rounded border-2 border-primary-500 bg-primary-500">
                  <Check className="h-3.5 w-3.5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Catering Services</p>
                  <p className="text-xs text-neutral-600">Full catering available</p>
                </div>
              </button>
            </div>
          </div>
        </DemoSection>

        {/* Conflux Example */}
        <DemoSection
          title="Conflux Header Example"
          description="Complete navigation header"
        >
          <div className="rounded-lg border-2 border-neutral-200">
            <div className="flex items-center justify-between border-b border-neutral-200 p-4">
              <div className="flex items-center gap-8">
                <span className="text-lg font-bold text-primary-600">Conflux</span>
                <NavigationMenu>
                  <NavigationItem href="/spaces" active>
                    Spaces
                  </NavigationItem>
                  <NavigationItem href="/bookings">Bookings</NavigationItem>
                  <NavigationItem href="/events">Events</NavigationItem>
                </NavigationMenu>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon">
                  <Settings className="h-5 w-5" />
                </Button>
                <Avatar size="sm">
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </DemoSection>

        {/* Features */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Navigation Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use active state to show current page</li>
            <li>• Keep navigation labels short and clear</li>
            <li>• Add icons for better recognition</li>
            <li>• Use hover states for interactivity</li>
            <li>• Group related navigation items</li>
            <li>• Make clickable areas large enough (44px min)</li>
            <li>• Use consistent navigation across the app</li>
            <li>• List items should have clear visual hierarchy</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
