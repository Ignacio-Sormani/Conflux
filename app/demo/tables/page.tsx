"use client";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  MoreVertical,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Eye,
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

const bookingsData = [
  {
    id: "BK-001",
    event: "Tech Conference 2024",
    space: "Conference Hall A",
    client: "John Doe",
    date: "Dec 15, 2024",
    guests: 200,
    price: "$2,500",
    status: "confirmed",
  },
  {
    id: "BK-002",
    event: "Annual Gala",
    space: "Grand Ballroom",
    client: "Alice Smith",
    date: "Jan 20, 2025",
    guests: 500,
    price: "$8,000",
    status: "pending",
  },
  {
    id: "BK-003",
    event: "Wedding Reception",
    space: "Outdoor Garden",
    client: "Bob Johnson",
    date: "Mar 5, 2025",
    guests: 150,
    price: "$1,800",
    status: "approved",
  },
  {
    id: "BK-004",
    event: "Product Launch",
    space: "Conference Hall B",
    client: "Diana Chen",
    date: "Feb 10, 2025",
    guests: 100,
    price: "$1,500",
    status: "cancelled",
  },
  {
    id: "BK-005",
    event: "Team Building",
    space: "Recreation Center",
    client: "Eve Martinez",
    date: "Nov 30, 2024",
    guests: 80,
    price: "$1,200",
    status: "completed",
  },
];

const spacesData = [
  {
    name: "Conference Hall A",
    institution: "Downtown Convention Center",
    capacity: 200,
    price: "$2,500",
    bookings: 24,
    rating: 4.5,
  },
  {
    name: "Grand Ballroom",
    institution: "Luxury Hotel & Spa",
    capacity: 500,
    price: "$8,000",
    bookings: 18,
    rating: 5.0,
  },
  {
    name: "Outdoor Garden",
    institution: "Botanical Garden Venue",
    capacity: 150,
    price: "$1,800",
    bookings: 12,
    rating: 4.2,
  },
];

export default function TablesDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Tables</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Data tables for displaying structured information in Conflux.
          </p>
        </div>

        {/* Basic Table */}
        <DemoSection
          title="Basic Table"
          description="Simple table with default styling"
        >
          <Table>
            <TableCaption>A list of your recent bookings</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsData.slice(0, 3).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.id}</TableCell>
                  <TableCell>{booking.event}</TableCell>
                  <TableCell>{booking.space}</TableCell>
                  <TableCell>{booking.date}</TableCell>
                  <TableCell className="text-right">{booking.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <CodeBlock
            code={`<Table>
  <TableCaption>Caption</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>Column</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>Data</TableCell>
    </TableRow>
  </TableBody>
</Table>`}
          />
        </DemoSection>

        {/* Striped Table */}
        <DemoSection
          title="Striped Table"
          description="Alternating row colors for better readability"
        >
          <Table variant="striped">
            <TableHeader>
              <TableRow>
                <TableHead>Space Name</TableHead>
                <TableHead>Institution</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Bookings</TableHead>
                <TableHead className="text-right">Price/Day</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {spacesData.map((space) => (
                <TableRow key={space.name}>
                  <TableCell className="font-medium">{space.name}</TableCell>
                  <TableCell>{space.institution}</TableCell>
                  <TableCell>{space.capacity} guests</TableCell>
                  <TableCell>{space.bookings}</TableCell>
                  <TableCell className="text-right">{space.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <CodeBlock code={`<Table variant="striped">...</Table>`} />
        </DemoSection>

        {/* Table with Status Badges */}
        <DemoSection
          title="Table with Badges"
          description="Status indicators and badges within table cells"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Guests</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsData.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.id}</TableCell>
                  <TableCell>{booking.event}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar size="sm">
                        <AvatarFallback>
                          {booking.client
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <span>{booking.client}</span>
                    </div>
                  </TableCell>
                  <TableCell>{booking.guests}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        booking.status as
                          | "confirmed"
                          | "pending"
                          | "approved"
                          | "cancelled"
                          | "completed"
                      }
                    >
                      {booking.status.charAt(0).toUpperCase() +
                        booking.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {booking.price}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <CodeBlock
            code={`<TableCell>
  <Badge variant="confirmed">Confirmed</Badge>
</TableCell>`}
          />
        </DemoSection>

        {/* Table with Actions */}
        <DemoSection
          title="Table with Actions"
          description="Action buttons and interactive elements"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsData.slice(0, 3).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.id}</TableCell>
                  <TableCell>{booking.event}</TableCell>
                  <TableCell>{booking.space}</TableCell>
                  <TableCell>{booking.date}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        booking.status as
                          | "confirmed"
                          | "pending"
                          | "approved"
                          | "cancelled"
                          | "completed"
                      }
                      size="sm"
                    >
                      {booking.status.charAt(0).toUpperCase() +
                        booking.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon-sm">
                        <Eye className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm">
                        <MoreVertical className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <CodeBlock
            code={`<TableCell>
  <div className="flex gap-2">
    <Button variant="ghost" size="icon-sm">
      <Eye />
    </Button>
  </div>
</TableCell>`}
          />
        </DemoSection>

        {/* Table with Footer */}
        <DemoSection
          title="Table with Footer"
          description="Summary or totals in the table footer"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Guests</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsData.slice(0, 4).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>{booking.event}</TableCell>
                  <TableCell>{booking.space}</TableCell>
                  <TableCell>{booking.guests}</TableCell>
                  <TableCell className="text-right">{booking.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell>950 guests</TableCell>
                <TableCell className="text-right font-bold">$13,800</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
          <CodeBlock
            code={`<TableFooter>
  <TableRow>
    <TableCell colSpan={2}>Total</TableCell>
    <TableCell>Value</TableCell>
  </TableRow>
</TableFooter>`}
          />
        </DemoSection>

        {/* Sortable Table Headers */}
        <DemoSection
          title="Sortable Headers"
          description="Interactive headers for sorting columns"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <button className="flex items-center gap-1 hover:text-neutral-900">
                    Event
                    <ArrowUp className="size-3" />
                  </button>
                </TableHead>
                <TableHead>
                  <button className="flex items-center gap-1 hover:text-neutral-900">
                    Client
                    <ArrowDown className="size-3" />
                  </button>
                </TableHead>
                <TableHead>
                  <button className="flex items-center gap-1 hover:text-neutral-900">
                    Date
                    <ArrowUp className="size-3 opacity-30" />
                  </button>
                </TableHead>
                <TableHead className="text-right">
                  <button className="flex items-center gap-1 hover:text-neutral-900">
                    Price
                    <ArrowUp className="size-3 opacity-30" />
                  </button>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsData.slice(0, 3).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.event}</TableCell>
                  <TableCell>{booking.client}</TableCell>
                  <TableCell>{booking.date}</TableCell>
                  <TableCell className="text-right">{booking.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <CodeBlock
            code={`<TableHead>
  <button className="flex items-center gap-1">
    Column Name
    <ArrowUp className="size-3" />
  </button>
</TableHead>`}
          />
        </DemoSection>

        {/* Admin Approval Table */}
        <DemoSection
          title="Admin Approval Table"
          description="Table for reviewing and approving booking requests"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookingsData.slice(0, 3).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{booking.event}</p>
                      <p className="text-xs text-neutral-600">{booking.id}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar size="sm">
                        <AvatarFallback>
                          {booking.client
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{booking.client}</p>
                        <p className="text-xs text-neutral-600">
                          {booking.guests} guests
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{booking.space}</TableCell>
                  <TableCell>{booking.date}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        booking.status as
                          | "confirmed"
                          | "pending"
                          | "approved"
                          | "cancelled"
                          | "completed"
                      }
                      size="sm"
                      dot
                    >
                      {booking.status.charAt(0).toUpperCase() +
                        booking.status.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        iconLeft={<Check className="size-3.5" />}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        iconLeft={<X className="size-3.5" />}
                      >
                        Reject
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <Check className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use TableCaption to provide context for screen readers</li>
            <li>• TableHead elements should describe column content clearly</li>
            <li>
              • Sortable headers should have aria-sort attribute indicating sort
              direction
            </li>
            <li>• Use semantic alignment (right-align for numbers/prices)</li>
            <li>• Keep row actions consistent across all rows</li>
            <li>
              • For large tables, consider pagination or virtual scrolling
            </li>
            <li>• Use striped variant for tables with many rows</li>
            <li>• Action buttons should have clear, descriptive labels or tooltips</li>
            <li>• Complex cell content should maintain readability on mobile</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
