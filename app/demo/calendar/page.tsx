"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { format, addDays, isSameDay } from "date-fns";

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

export default function CalendarDemo() {
  const [singleDate, setSingleDate] = useState<Date | undefined>(new Date());
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({
    from: new Date(),
    to: addDays(new Date(), 4),
  });
  const [multipleDates, setMultipleDates] = useState<Date[]>([
    new Date(),
    addDays(new Date(), 2),
    addDays(new Date(), 5),
  ]);

  // Mock booked dates for availability calendar
  const bookedDates = [
    addDays(new Date(), 3),
    addDays(new Date(), 4),
    addDays(new Date(), 10),
    addDays(new Date(), 11),
    addDays(new Date(), 12),
    addDays(new Date(), 20),
  ];

  const isDateBooked = (date: Date) => {
    return bookedDates.some((bookedDate) => isSameDay(date, bookedDate));
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Calendar</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Date pickers for booking, scheduling, and availability in Conflux.
          </p>
        </div>

        {/* Single Date Selection */}
        <DemoSection
          title="Single Date Selection"
          description="Pick a single date for event scheduling"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="pt-6">
                <Calendar
                  mode="single"
                  selected={singleDate}
                  onSelect={setSingleDate}
                  className="rounded-lg border border-neutral-200"
                />
              </CardContent>
            </Card>

            <div className="flex flex-col justify-center space-y-4">
              <div>
                <h3 className="mb-2 font-semibold text-neutral-900">
                  Selected Date
                </h3>
                {singleDate ? (
                  <p className="text-2xl font-bold text-primary-600">
                    {format(singleDate, "MMMM d, yyyy")}
                  </p>
                ) : (
                  <p className="text-neutral-500">No date selected</p>
                )}
              </div>
              <Separator />
              <div>
                <h3 className="mb-2 font-semibold text-neutral-900">Use Case</h3>
                <p className="text-sm text-neutral-600">
                  Perfect for selecting event dates, deadlines, or single-day
                  bookings.
                </p>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`const [date, setDate] = useState<Date | undefined>(new Date());

<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
/>`}
          />
        </DemoSection>

        {/* Date Range Selection */}
        <DemoSection
          title="Date Range Selection"
          description="Select start and end dates for bookings"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="pt-6">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={(range) => setDateRange(range || {})}
                  numberOfMonths={2}
                  className="rounded-lg border border-neutral-200"
                />
              </CardContent>
            </Card>

            <div className="flex flex-col justify-center space-y-4">
              <div>
                <h3 className="mb-2 font-semibold text-neutral-900">
                  Selected Range
                </h3>
                {dateRange?.from ? (
                  <>
                    <p className="text-lg font-semibold text-neutral-900">
                      From:{" "}
                      <span className="text-primary-600">
                        {format(dateRange.from, "MMM d, yyyy")}
                      </span>
                    </p>
                    {dateRange.to && (
                      <p className="text-lg font-semibold text-neutral-900">
                        To:{" "}
                        <span className="text-primary-600">
                          {format(dateRange.to, "MMM d, yyyy")}
                        </span>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-neutral-500">No range selected</p>
                )}
              </div>
              <Separator />
              <div>
                <h3 className="mb-2 font-semibold text-neutral-900">Duration</h3>
                {dateRange?.from && dateRange?.to ? (
                  <p className="text-2xl font-bold text-secondary-600">
                    {Math.ceil(
                      (dateRange.to.getTime() - dateRange.from.getTime()) /
                        (1000 * 60 * 60 * 24)
                    ) + 1}{" "}
                    days
                  </p>
                ) : (
                  <p className="text-neutral-500">Select a range</p>
                )}
              </div>
              <Separator />
              <div>
                <h3 className="mb-2 font-semibold text-neutral-900">Use Case</h3>
                <p className="text-sm text-neutral-600">
                  Ideal for multi-day space bookings, conferences, or events that
                  span several days.
                </p>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`const [range, setRange] = useState<{ from?: Date; to?: Date }>({});

<Calendar
  mode="range"
  selected={range}
  onSelect={setRange}
  numberOfMonths={2}
/>`}
          />
        </DemoSection>

        {/* Multiple Dates Selection */}
        <DemoSection
          title="Multiple Dates Selection"
          description="Select multiple non-consecutive dates"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="pt-6">
                <Calendar
                  mode="multiple"
                  selected={multipleDates}
                  onSelect={(dates) => setMultipleDates(dates || [])}
                  className="rounded-lg border border-neutral-200"
                />
              </CardContent>
            </Card>

            <div className="flex flex-col justify-center space-y-4">
              <div>
                <h3 className="mb-3 font-semibold text-neutral-900">
                  Selected Dates ({multipleDates.length})
                </h3>
                {multipleDates.length > 0 ? (
                  <div className="space-y-2">
                    {multipleDates.slice(0, 5).map((date, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2"
                      >
                        <span className="text-sm font-medium text-neutral-900">
                          {format(date, "EEEE, MMMM d, yyyy")}
                        </span>
                        <Badge variant="default" className="text-xs">
                          Day {index + 1}
                        </Badge>
                      </div>
                    ))}
                    {multipleDates.length > 5 && (
                      <p className="text-sm text-neutral-500">
                        +{multipleDates.length - 5} more dates
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-neutral-500">No dates selected</p>
                )}
              </div>
              <Separator />
              <div>
                <h3 className="mb-2 font-semibold text-neutral-900">Use Case</h3>
                <p className="text-sm text-neutral-600">
                  Perfect for recurring events, workshop series, or selecting
                  multiple available dates for a space.
                </p>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`const [dates, setDates] = useState<Date[]>([]);

<Calendar
  mode="multiple"
  selected={dates}
  onSelect={setDates}
/>`}
          />
        </DemoSection>

        {/* Availability Calendar */}
        <DemoSection
          title="Availability Calendar"
          description="Show booked and available dates for spaces"
        >
          <Card>
            <CardHeader>
              <CardTitle>Grand Conference Hall - Availability</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <Calendar
                    mode="single"
                    selected={singleDate}
                    onSelect={setSingleDate}
                    disabled={(date) => isDateBooked(date)}
                    className="rounded-lg border border-neutral-200"
                    modifiers={{
                      booked: bookedDates,
                    }}
                    modifiersClassNames={{
                      booked:
                        "bg-red-100 text-red-900 line-through opacity-50 hover:bg-red-100",
                    }}
                  />
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="mb-3 font-semibold text-neutral-900">Legend</h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-md bg-primary-500" />
                        <span className="text-sm text-neutral-700">
                          Selected date
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-md bg-neutral-100" />
                        <span className="text-sm text-neutral-700">Today</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-md bg-red-100 text-center text-sm leading-8 text-red-900 line-through">
                          12
                        </div>
                        <span className="text-sm text-neutral-700">
                          Already booked
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-md border border-neutral-200 text-center text-sm leading-8 text-neutral-900">
                          15
                        </div>
                        <span className="text-sm text-neutral-700">Available</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="mb-3 font-semibold text-neutral-900">
                      Upcoming Bookings
                    </h3>
                    <div className="space-y-2">
                      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-neutral-900">
                              Corporate Conference
                            </p>
                            <p className="text-sm text-neutral-600">
                              {format(bookedDates[0], "MMM d")} -{" "}
                              {format(bookedDates[1], "MMM d, yyyy")}
                            </p>
                          </div>
                          <Badge variant="confirmed">Confirmed</Badge>
                        </div>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-neutral-900">
                              Tech Summit 2026
                            </p>
                            <p className="text-sm text-neutral-600">
                              {format(bookedDates[2], "MMM d")} -{" "}
                              {format(bookedDates[4], "MMM d, yyyy")}
                            </p>
                          </div>
                          <Badge variant="pending">Pending</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <CodeBlock
            code={`const bookedDates = [/* array of booked dates */];

<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  disabled={(date) => isDateBooked(date)}
  modifiers={{ booked: bookedDates }}
  modifiersClassNames={{
    booked: "bg-red-100 text-red-900 line-through opacity-50"
  }}
/>`}
          />
        </DemoSection>

        {/* Conflux Booking Example */}
        <DemoSection title="Complete Booking Flow">
          <Card variant="elevated">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">Book Ocean View Ballroom</CardTitle>
                  <p className="mt-1 text-neutral-600">
                    Miami Beach Convention Center
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-neutral-900">
                      $3,200
                    </span>
                    <span className="text-sm text-neutral-600">/ day</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-3 font-semibold text-neutral-900">
                  Select Your Dates
                </h3>
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={(range) => setDateRange(range || {})}
                  numberOfMonths={2}
                  className="rounded-lg border border-neutral-200"
                  disabled={(date) => isDateBooked(date)}
                />
              </div>

              <Separator />

              <div className="rounded-lg bg-gradient-to-r from-primary-50 to-secondary-50 p-6">
                <h3 className="mb-4 font-semibold text-neutral-900">
                  Booking Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-700">Check-in</span>
                    <span className="font-semibold text-neutral-900">
                      {dateRange?.from
                        ? format(dateRange.from, "MMMM d, yyyy")
                        : "Not selected"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-700">Check-out</span>
                    <span className="font-semibold text-neutral-900">
                      {dateRange?.to
                        ? format(dateRange.to, "MMMM d, yyyy")
                        : "Not selected"}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-700">Duration</span>
                    <span className="font-semibold text-neutral-900">
                      {dateRange?.from && dateRange?.to
                        ? `${
                            Math.ceil(
                              (dateRange.to.getTime() - dateRange.from.getTime()) /
                                (1000 * 60 * 60 * 24)
                            ) + 1
                          } days`
                        : "Select dates"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-700">Daily Rate</span>
                    <span className="font-semibold text-neutral-900">$3,200</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="font-bold text-neutral-900">Total</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {dateRange?.from && dateRange?.to
                        ? `$${(
                            (Math.ceil(
                              (dateRange.to.getTime() - dateRange.from.getTime()) /
                                (1000 * 60 * 60 * 24)
                            ) +
                              1) *
                            3200
                          ).toLocaleString()}`
                        : "$0"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1">
                  Save for Later
                </Button>
                <Button
                  variant="gradient"
                  className="flex-1"
                  disabled={!dateRange?.from || !dateRange?.to}
                >
                  Request Booking
                </Button>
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
            <li>• Use single date for one-day events or deadlines</li>
            <li>• Use date range for multi-day bookings or conferences</li>
            <li>• Disable unavailable dates to prevent double-booking</li>
            <li>• Show visual indicators for booked vs available dates</li>
            <li>• Display pricing calculation based on selected dates</li>
            <li>• Use multiple months view for better date selection UX</li>
            <li>• Always show a booking summary with total cost</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
