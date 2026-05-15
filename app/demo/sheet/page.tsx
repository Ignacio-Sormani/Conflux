"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calendar, MapPin, Users, DollarSign } from "lucide-react";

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

export default function SheetDemo() {
  const [bookingDetails, setBookingDetails] = useState({
    name: "",
    email: "",
    notes: "",
  });

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Sheet</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Slide-in panels for forms, details, and actions.
          </p>
        </div>

        {/* Basic Sheets */}
        <DemoSection
          title="Directional Sheets"
          description="Sheets can slide in from any direction"
        >
          <div className="flex flex-wrap gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Right (Default)</Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>Right Sheet</SheetTitle>
                  <SheetDescription>
                    This sheet slides in from the right side.
                  </SheetDescription>
                </SheetHeader>
                <div className="py-6">
                  <p className="text-sm text-neutral-700">
                    Sheet content goes here. This is the default direction.
                  </p>
                </div>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Left</Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Left Sheet</SheetTitle>
                  <SheetDescription>
                    This sheet slides in from the left side.
                  </SheetDescription>
                </SheetHeader>
                <div className="py-6">
                  <p className="text-sm text-neutral-700">
                    Useful for navigation menus or filters.
                  </p>
                </div>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Top</Button>
              </SheetTrigger>
              <SheetContent side="top">
                <SheetHeader>
                  <SheetTitle>Top Sheet</SheetTitle>
                  <SheetDescription>
                    This sheet slides in from the top.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Bottom</Button>
              </SheetTrigger>
              <SheetContent side="bottom">
                <SheetHeader>
                  <SheetTitle>Bottom Sheet</SheetTitle>
                  <SheetDescription>
                    This sheet slides in from the bottom.
                  </SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </div>
          <CodeBlock
            code={`<Sheet>
  <SheetTrigger asChild>
    <Button>Open Sheet</Button>
  </SheetTrigger>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Title</SheetTitle>
      <SheetDescription>Description</SheetDescription>
    </SheetHeader>
    {/* Content */}
  </SheetContent>
</Sheet>`}
          />
        </DemoSection>

        {/* Booking Form Example */}
        <DemoSection
          title="Booking Form Example"
          description="Real-world use case for Conflux"
        >
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="gradient" size="lg">
                Request Booking
              </Button>
            </SheetTrigger>
            <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
              <SheetHeader>
                <SheetTitle>Request Space Booking</SheetTitle>
                <SheetDescription>
                  Fill out the form to request a booking for this space.
                </SheetDescription>
              </SheetHeader>

              {/* Space Info Card */}
              <div className="my-6 rounded-lg border-2 border-neutral-200 bg-neutral-50 p-4">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-neutral-900">
                      Grand Conference Hall
                    </h4>
                    <p className="text-sm text-neutral-600">
                      Downtown Convention Center
                    </p>
                  </div>
                  <Badge variant="confirmed">Available</Badge>
                </div>
                <Separator className="my-3" />
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-neutral-700">
                    <Users className="h-4 w-4" />
                    <span>500 capacity</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-700">
                    <DollarSign className="h-4 w-4" />
                    <span>$2,500/day</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-700">
                    <MapPin className="h-4 w-4" />
                    <span>New York</span>
                  </div>
                  <div className="flex items-center gap-2 text-neutral-700">
                    <Calendar className="h-4 w-4" />
                    <span>Flexible dates</span>
                  </div>
                </div>
              </div>

              {/* Booking Form */}
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={bookingDetails.name}
                    onChange={(e) =>
                      setBookingDetails({ ...bookingDetails, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={bookingDetails.email}
                    onChange={(e) =>
                      setBookingDetails({ ...bookingDetails, email: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="event-type">Event Type</Label>
                  <Input id="event-type" placeholder="Corporate Conference" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Start Date</Label>
                    <Input id="start-date" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-date">End Date</Label>
                    <Input id="end-date" type="date" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="attendees">Expected Attendees</Label>
                  <Input id="attendees" type="number" placeholder="250" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special requirements or questions..."
                    className="min-h-[100px]"
                    value={bookingDetails.notes}
                    onChange={(e) =>
                      setBookingDetails({ ...bookingDetails, notes: e.target.value })
                    }
                  />
                </div>
              </div>

              <SheetFooter>
                <SheetClose asChild>
                  <Button variant="outline">Cancel</Button>
                </SheetClose>
                <Button variant="gradient">Submit Request</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </DemoSection>

        {/* Space Details Example */}
        <DemoSection title="Space Details Viewer">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">View Space Details</Button>
            </SheetTrigger>
            <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
              <SheetHeader>
                <SheetTitle>Ocean View Ballroom</SheetTitle>
                <SheetDescription>Miami Beach Convention Center</SheetDescription>
              </SheetHeader>

              <div className="space-y-6 py-6">
                {/* Status Badge */}
                <div className="flex gap-2">
                  <Badge variant="confirmed">Available</Badge>
                  <Badge variant="default">Featured</Badge>
                </div>

                {/* Pricing */}
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-neutral-900">$3,200</span>
                    <span className="text-sm text-neutral-600">/ day</span>
                  </div>
                  <p className="mt-1 text-sm text-neutral-600">
                    Weekday rate • Weekend +20%
                  </p>
                </div>

                <Separator />

                {/* Details */}
                <div>
                  <h4 className="mb-3 font-semibold text-neutral-900">Details</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-neutral-600">Capacity</dt>
                      <dd className="font-medium text-neutral-900">800 people</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-neutral-600">Space Size</dt>
                      <dd className="font-medium text-neutral-900">12,000 sq ft</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-neutral-600">Ceiling Height</dt>
                      <dd className="font-medium text-neutral-900">18 feet</dd>
                    </div>
                  </dl>
                </div>

                <Separator />

                {/* Amenities */}
                <div>
                  <h4 className="mb-3 font-semibold text-neutral-900">Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline">WiFi</Badge>
                    <Badge variant="outline">AV Equipment</Badge>
                    <Badge variant="outline">Catering</Badge>
                    <Badge variant="outline">Parking</Badge>
                    <Badge variant="outline">Stage</Badge>
                  </div>
                </div>

                <Separator />

                {/* Description */}
                <div>
                  <h4 className="mb-3 font-semibold text-neutral-900">Description</h4>
                  <p className="text-sm leading-relaxed text-neutral-700">
                    Stunning oceanfront ballroom with panoramic views of the Atlantic.
                    Perfect for weddings, galas, conferences, and corporate events.
                    Features state-of-the-art lighting and sound systems.
                  </p>
                </div>
              </div>

              <SheetFooter>
                <Button variant="outline" className="w-full">
                  Contact Admin
                </Button>
                <Button variant="gradient" className="w-full">
                  Request Booking
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">Best Practices</h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use sheets for forms, detailed views, or settings</li>
            <li>• Keep sheet content focused on a single task</li>
            <li>• Use SheetFooter for primary actions</li>
            <li>• Right side is default and most common</li>
            <li>• Bottom sheets work well on mobile</li>
            <li>• Always include a clear way to close (X button or Cancel)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
