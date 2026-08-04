"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  CardAction,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Building2,
  Calendar,
  Users,
  MapPin,
  DollarSign,
  Star,
  Heart,
  MoreVertical,
  Check,
  Clock,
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

export default function CardsDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Cards</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Flexible card containers for displaying content in the Conflux
            platform.
          </p>
        </div>

        {/* Card Variants */}
        <DemoSection
          title="Card Variants"
          description="Different visual styles for various use cases"
        >
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card variant="default">
              <CardHeader>
                <CardTitle>Default Card</CardTitle>
                <CardDescription>
                  Standard card with border and subtle shadow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Perfect for most use cases in the application.
                </p>
              </CardContent>
            </Card>

            <Card variant="elevated">
              <CardHeader>
                <CardTitle>Elevated Card</CardTitle>
                <CardDescription>
                  Enhanced shadow with hover effect
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Great for important content that needs emphasis.
                </p>
              </CardContent>
            </Card>

            <Card variant="outline">
              <CardHeader>
                <CardTitle>Outline Card</CardTitle>
                <CardDescription>
                  Prominent border, no shadow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Useful for grouping related content.
                </p>
              </CardContent>
            </Card>

            <Card variant="ghost">
              <CardHeader>
                <CardTitle>Ghost Card</CardTitle>
                <CardDescription>Minimal styling, no border</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Subtle container for secondary content.
                </p>
              </CardContent>
            </Card>

            <Card variant="gradient" className="md:col-span-2">
              <CardHeader>
                <CardTitle className="text-white">Gradient Card</CardTitle>
                <CardDescription className="text-white/90">
                  Vibrant gradient background with Conflux brand colors
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-white/80">
                  Perfect for featured content, CTAs, or premium offerings.
                </p>
              </CardContent>
            </Card>
          </div>
          <CodeBlock
            code={`<Card variant="default">...</Card>
<Card variant="elevated">...</Card>
<Card variant="outline">...</Card>
<Card variant="ghost">...</Card>
<Card variant="gradient">...</Card>`}
          />
        </DemoSection>

        {/* Interactive Cards */}
        <DemoSection
          title="Interactive Cards"
          description="Cards that respond to user interaction"
        >
          <div className="grid gap-6 md:grid-cols-3">
            <Card variant="default" interactive>
              <CardHeader>
                <CardTitle>Clickable Card</CardTitle>
                <CardDescription>Hover to see the effect</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  This card has hover effects and can be clicked.
                </p>
              </CardContent>
            </Card>

            <Card variant="elevated" interactive>
              <CardHeader>
                <CardTitle>Interactive Elevated</CardTitle>
                <CardDescription>Enhanced hover state</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Combines elevated style with interactive behavior.
                </p>
              </CardContent>
            </Card>

            <Card variant="outline" interactive>
              <CardHeader>
                <CardTitle>Interactive Outline</CardTitle>
                <CardDescription>Border highlights on hover</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Outline style with interactive effects.
                </p>
              </CardContent>
            </Card>
          </div>
          <CodeBlock code={`<Card variant="default" interactive>...</Card>`} />
        </DemoSection>

        {/* Card with Actions */}
        <DemoSection
          title="Cards with Actions"
          description="Header actions and footer buttons"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>With Header Action</CardTitle>
                <CardDescription>Action button in the header</CardDescription>
                <CardAction>
                  <Button variant="ghost" size="icon-sm">
                    <MoreVertical />
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  The CardAction component positions actions in the header area.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>With Footer Buttons</CardTitle>
                <CardDescription>Actions in the footer</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Footer is perfect for primary and secondary actions.
                </p>
              </CardContent>
              <CardFooter className="gap-2">
                <Button variant="default" className="flex-1">
                  Primary
                </Button>
                <Button variant="outline" className="flex-1">
                  Secondary
                </Button>
              </CardFooter>
            </Card>
          </div>
          <CodeBlock
            code={`<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardAction>
      <Button>...</Button>
    </CardAction>
  </CardHeader>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world card examples from the platform"
        >
          <div className="grid gap-6">
            {/* Space Listing Card */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card variant="elevated" interactive>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle>Conference Hall A</CardTitle>
                      <CardDescription className="mt-1.5">
                        Downtown Convention Center
                      </CardDescription>
                    </div>
                    <Button variant="ghost" size="icon-sm">
                      <Heart />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" size="sm">
                      <Users className="size-3" />
                      200 capacity
                    </Badge>
                    <Badge variant="outline" size="sm">
                      <MapPin className="size-3" />
                      Downtown
                    </Badge>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-neutral-900">
                      $2,500
                    </span>
                    <span className="text-sm text-neutral-600">/ day</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 text-neutral-300" />
                    <span className="ml-1 text-sm text-neutral-600">(24)</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="gradient" className="w-full">
                    Book Now
                  </Button>
                </CardFooter>
              </Card>

              <Card variant="elevated" interactive>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle>Grand Ballroom</CardTitle>
                      <CardDescription className="mt-1.5">
                        Luxury Hotel & Spa
                      </CardDescription>
                    </div>
                    <Badge variant="success" size="sm" icon={<Star />}>
                      Premium
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" size="sm">
                      <Users className="size-3" />
                      500 capacity
                    </Badge>
                    <Badge variant="outline" size="sm">
                      <MapPin className="size-3" />
                      City Center
                    </Badge>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-neutral-900">
                      $8,000
                    </span>
                    <span className="text-sm text-neutral-600">/ day</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <span className="ml-1 text-sm text-neutral-600">(89)</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="gradient" className="w-full">
                    Book Now
                  </Button>
                </CardFooter>
              </Card>

              <Card variant="elevated" interactive>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle>Outdoor Garden</CardTitle>
                      <CardDescription className="mt-1.5">
                        Botanical Garden Venue
                      </CardDescription>
                    </div>
                    <Button variant="ghost" size="icon-sm">
                      <Heart className="fill-error-500 text-error-500" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" size="sm">
                      <Users className="size-3" />
                      150 capacity
                    </Badge>
                    <Badge variant="outline" size="sm">
                      <MapPin className="size-3" />
                      Suburbs
                    </Badge>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-neutral-900">
                      $1,800
                    </span>
                    <span className="text-sm text-neutral-600">/ day</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-warning-500 text-warning-500" />
                    <Star className="size-4 fill-neutral-300 text-neutral-300" />
                    <span className="ml-1 text-sm text-neutral-600">(12)</span>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="gradient" className="w-full">
                    Book Now
                  </Button>
                </CardFooter>
              </Card>
            </div>

            {/* Booking Status Cards */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Tech Conference 2024</CardTitle>
                      <CardDescription className="mt-1.5">
                        Conference Hall A • Dec 15, 2024
                      </CardDescription>
                    </div>
                    <Badge variant="confirmed" dot>
                      Confirmed
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Avatar size="sm">
                      <AvatarFallback>JD</AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <p className="font-medium">John Doe</p>
                      <p className="text-neutral-600">Event Organizer</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-neutral-600">
                      <Users className="size-4" />
                      <span>200 guests</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-neutral-600">
                      <DollarSign className="size-4" />
                      <span>$2,500</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="outline" className="flex-1">
                    View Details
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MoreVertical />
                  </Button>
                </CardFooter>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Annual Gala</CardTitle>
                      <CardDescription className="mt-1.5">
                        Grand Ballroom • Jan 20, 2025
                      </CardDescription>
                    </div>
                    <Badge variant="pending" icon={<Clock />}>
                      Pending
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Avatar size="sm">
                      <AvatarFallback>AS</AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <p className="font-medium">Alice Smith</p>
                      <p className="text-neutral-600">Client</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1.5 text-neutral-600">
                      <Users className="size-4" />
                      <span>500 guests</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-neutral-600">
                      <DollarSign className="size-4" />
                      <span>$8,000</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button variant="success" className="flex-1" iconLeft={<Check />}>
                    Approve
                  </Button>
                  <Button variant="outline" className="flex-1">
                    Review
                  </Button>
                </CardFooter>
              </Card>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-6 md:grid-cols-4">
              <Card variant="ghost">
                <CardContent className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-lg bg-primary-100">
                    <Calendar className="size-6 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">24</p>
                    <p className="text-sm text-neutral-600">Active Bookings</p>
                  </div>
                </CardContent>
              </Card>

              <Card variant="ghost">
                <CardContent className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-lg bg-secondary-100">
                    <Building2 className="size-6 text-secondary-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">12</p>
                    <p className="text-sm text-neutral-600">Total Spaces</p>
                  </div>
                </CardContent>
              </Card>

              <Card variant="ghost">
                <CardContent className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-lg bg-success-100">
                    <DollarSign className="size-6 text-success-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">$125K</p>
                    <p className="text-sm text-neutral-600">Revenue</p>
                  </div>
                </CardContent>
              </Card>

              <Card variant="ghost">
                <CardContent className="flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-lg bg-warning-100">
                    <Users className="size-6 text-warning-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-neutral-900">156</p>
                    <p className="text-sm text-neutral-600">Total Clients</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <Check className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use semantic HTML inside cards (headings, paragraphs, lists)</li>
            <li>• Interactive cards should have role="button" or be wrapped in links</li>
            <li>• Card titles should use appropriate heading levels (h2, h3)</li>
            <li>• Maintain sufficient color contrast on gradient cards</li>
            <li>• Group related cards in sections with descriptive headings</li>
            <li>• Footer buttons should have clear, action-oriented labels</li>
            <li>• Use CardDescription for context, not decorative text</li>
            <li>• Stats cards should have aria-labels for screen readers</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
