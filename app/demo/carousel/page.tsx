"use client";

import { Carousel } from "@/components/ui/carousel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

// Placeholder slides (empty boxes with slide numbers)
const conferenceHallImages = ["1", "2", "3", "4"];
const ballroomImages = ["1", "2", "3"];
const gardenImages = ["1", "2", "3"];

export default function CarouselDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Carousel</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Swipeable carousel component with navigation controls. Displaying placeholder boxes for demonstration.
          </p>
        </div>

        {/* Basic Carousel */}
        <DemoSection
          title="Basic Carousel"
          description="Simple carousel with 4 slides"
        >
          <Carousel images={conferenceHallImages} />
          <CodeBlock
            code={`// Pass an array of any values - component will render placeholder boxes
const slides = ["1", "2", "3", "4"];

<Carousel images={slides} />`}
          />
        </DemoSection>

        {/* Aspect Ratios */}
        <DemoSection
          title="Aspect Ratios"
          description="Different aspect ratios for various layouts"
        >
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Video (16:9) - Default
              </h3>
              <Carousel images={ballroomImages} aspectRatio="video" />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Square (1:1)
              </h3>
              <Carousel images={gardenImages} aspectRatio="square" />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold text-neutral-700">
                Wide (21:9)
              </h3>
              <Carousel images={conferenceHallImages} aspectRatio="wide" />
            </div>
          </div>
          <CodeBlock
            code={`<Carousel images={images} aspectRatio="video" />
<Carousel images={images} aspectRatio="square" />
<Carousel images={images} aspectRatio="wide" />`}
          />
        </DemoSection>

        {/* In Cards */}
        <DemoSection
          title="Space Listing Cards"
          description="Carousel integrated into space cards"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <Carousel images={conferenceHallImages} className="rounded-t-xl" />
              <CardHeader>
                <CardTitle>Conference Hall A</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Modern conference space with capacity for 200 guests
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-neutral-900">$2,500</span>
                  <span className="text-sm text-neutral-600">/ day</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <Carousel images={ballroomImages} className="rounded-t-xl" />
              <CardHeader>
                <CardTitle>Grand Ballroom</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-neutral-600">
                  Elegant ballroom perfect for weddings and galas
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-neutral-900">$8,000</span>
                  <span className="text-sm text-neutral-600">/ day</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </DemoSection>

        {/* Single Slide (No Controls) */}
        <DemoSection
          title="Single Slide"
          description="When only one slide is provided, navigation controls are hidden"
        >
          <div className="max-w-md">
            <Carousel images={["1"]} />
          </div>
          <CodeBlock code={`<Carousel images={["1"]} />`} />
        </DemoSection>

        {/* Features */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">Features</h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Swipe support on mobile devices</li>
            <li>• Keyboard navigation (arrow keys)</li>
            <li>• Loop enabled - cycles back to first slide</li>
            <li>• Prev/Next buttons with hover effects</li>
            <li>• Dot indicators show current position</li>
            <li>• Automatic aspect ratio handling</li>
            <li>• Hides controls when only one slide</li>
            <li>• Responsive and mobile-first</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
