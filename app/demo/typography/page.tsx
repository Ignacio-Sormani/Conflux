"use client";

import { Separator } from "@/components/ui/separator";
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

export default function TypographyDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Typography</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Text styles and hierarchy for the Conflux design system.
          </p>
        </div>

        {/* Headings */}
        <DemoSection title="Headings" description="Six levels of headings">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-neutral-900">Heading 1</h1>
            <h2 className="text-3xl font-bold text-neutral-900">Heading 2</h2>
            <h3 className="text-2xl font-bold text-neutral-900">Heading 3</h3>
            <h4 className="text-xl font-semibold text-neutral-900">Heading 4</h4>
            <h5 className="text-lg font-semibold text-neutral-900">Heading 5</h5>
            <h6 className="text-base font-semibold text-neutral-900">Heading 6</h6>
          </div>
          <CodeBlock
            code={`<h1 className="text-4xl font-bold">Heading 1</h1>
<h2 className="text-3xl font-bold">Heading 2</h2>
<h3 className="text-2xl font-bold">Heading 3</h3>
<h4 className="text-xl font-semibold">Heading 4</h4>
<h5 className="text-lg font-semibold">Heading 5</h5>
<h6 className="text-base font-semibold">Heading 6</h6>`}
          />
        </DemoSection>

        {/* Body Text */}
        <DemoSection title="Body Text" description="Different text sizes">
          <div className="space-y-4">
            <p className="text-lg text-neutral-900">
              Large body text - Used for important paragraphs and introductions.
              Perfect for hero sections and key messages.
            </p>
            <p className="text-base text-neutral-900">
              Regular body text - The standard text size for most content. Lorem
              ipsum dolor sit amet, consectetur adipiscing elit. This is the most
              commonly used text size.
            </p>
            <p className="text-sm text-neutral-600">
              Small text - Used for secondary information, captions, and supporting
              details. Great for metadata and less important content.
            </p>
            <p className="text-xs text-neutral-500">
              Extra small text - Used for fine print, timestamps, and metadata.
              Should be used sparingly for tertiary information.
            </p>
          </div>
          <CodeBlock
            code={`<p className="text-lg">Large text</p>
<p className="text-base">Regular text</p>
<p className="text-sm text-neutral-600">Small text</p>
<p className="text-xs text-neutral-500">Extra small</p>`}
          />
        </DemoSection>

        {/* Font Weights */}
        <DemoSection title="Font Weights" description="Different text weights">
          <div className="space-y-2">
            <p className="text-lg font-bold text-neutral-900">Bold text</p>
            <p className="text-lg font-semibold text-neutral-900">Semibold text</p>
            <p className="text-lg font-medium text-neutral-900">Medium text</p>
            <p className="text-lg font-normal text-neutral-900">Regular text</p>
            <p className="text-lg font-light text-neutral-900">Light text</p>
          </div>
          <CodeBlock
            code={`<p className="font-bold">Bold</p>
<p className="font-semibold">Semibold</p>
<p className="font-medium">Medium</p>
<p className="font-normal">Regular</p>
<p className="font-light">Light</p>`}
          />
        </DemoSection>

        {/* Text Colors */}
        <DemoSection title="Text Colors" description="Conflux color palette">
          <div className="space-y-2">
            <p className="text-neutral-900">Primary text (neutral-900)</p>
            <p className="text-neutral-700">Secondary text (neutral-700)</p>
            <p className="text-neutral-600">Muted text (neutral-600)</p>
            <p className="text-neutral-500">Disabled text (neutral-500)</p>
            <p className="text-primary-600">Primary colored text</p>
            <p className="text-secondary-600">Secondary colored text</p>
            <p className="text-error-600">Error text</p>
            <p className="text-success-600">Success text</p>
            <p className="text-warning-600">Warning text</p>
          </div>
          <CodeBlock
            code={`<p className="text-neutral-900">Primary</p>
<p className="text-neutral-600">Muted</p>
<p className="text-primary-600">Primary color</p>
<p className="text-error-600">Error</p>
<p className="text-success-600">Success</p>`}
          />
        </DemoSection>

        {/* Text Styles */}
        <DemoSection title="Text Styles" description="Special formatting">
          <div className="space-y-2">
            <p className="italic text-neutral-900">Italic text</p>
            <p className="underline text-neutral-900">Underlined text</p>
            <p className="line-through text-neutral-900">Strikethrough text</p>
            <p className="uppercase text-neutral-900">Uppercase text</p>
            <p className="lowercase text-neutral-900">LOWERCASE TEXT</p>
            <p className="capitalize text-neutral-900">capitalized text</p>
          </div>
          <CodeBlock
            code={`<p className="italic">Italic</p>
<p className="underline">Underlined</p>
<p className="line-through">Strikethrough</p>
<p className="uppercase">Uppercase</p>
<p className="capitalize">Capitalized</p>`}
          />
        </DemoSection>

        {/* Lists */}
        <DemoSection title="Lists" description="Ordered and unordered lists">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="mb-3 text-sm font-semibold text-neutral-700">
                Unordered List
              </h4>
              <ul className="list-disc space-y-2 pl-6 text-sm text-neutral-700">
                <li>First list item</li>
                <li>Second list item</li>
                <li>Third list item with more text to show wrapping behavior</li>
                <li>Fourth list item</li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-neutral-700">
                Ordered List
              </h4>
              <ol className="list-decimal space-y-2 pl-6 text-sm text-neutral-700">
                <li>First step in the process</li>
                <li>Second step to complete</li>
                <li>Third step with detailed information</li>
                <li>Final step</li>
              </ol>
            </div>
          </div>
          <CodeBlock
            code={`<ul className="list-disc space-y-2 pl-6">
  <li>List item</li>
</ul>

<ol className="list-decimal space-y-2 pl-6">
  <li>Ordered item</li>
</ol>`}
          />
        </DemoSection>

        {/* Conflux Examples */}
        <DemoSection
          title="Conflux Text Examples"
          description="Real-world typography usage"
        >
          <div className="space-y-8">
            {/* Space Title */}
            <div>
              <h4 className="text-2xl font-bold text-neutral-900">
                Conference Hall A
              </h4>
              <p className="text-neutral-600">Downtown Convention Center</p>
            </div>

            <Separator />

            {/* Price Display */}
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-neutral-900">$2,500</span>
              <span className="text-sm text-neutral-600">/ day</span>
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h4 className="mb-2 text-lg font-semibold text-neutral-900">
                About this space
              </h4>
              <p className="text-sm leading-relaxed text-neutral-700">
                Modern conference space perfect for corporate events, seminars, and
                workshops. Features state-of-the-art AV equipment, high-speed WiFi,
                and flexible seating arrangements for up to 500 attendees.
              </p>
            </div>

            <Separator />

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold text-neutral-900">500</p>
                <p className="text-xs text-neutral-600">Max Capacity</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-900">4.8</p>
                <p className="text-xs text-neutral-600">Rating</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-neutral-900">142</p>
                <p className="text-xs text-neutral-600">Bookings</p>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`// Space title
<h4 className="text-2xl font-bold">Conference Hall A</h4>
<p className="text-neutral-600">Downtown Center</p>

// Price
<span className="text-3xl font-bold">$2,500</span>
<span className="text-sm text-neutral-600">/ day</span>

// Description
<p className="text-sm leading-relaxed text-neutral-700">
  Modern conference space...
</p>`}
          />
        </DemoSection>

        {/* Card Example */}
        <DemoSection title="Complete Card Example">
          <Card>
            <CardHeader>
              <CardTitle>Grand Conference Hall</CardTitle>
              <p className="text-sm text-neutral-600">
                Downtown Convention Center • New York, NY
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm leading-relaxed text-neutral-700">
                  Perfect for corporate events, conferences, and large gatherings.
                  Includes professional AV equipment and flexible seating.
                </p>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-neutral-600">Price per day</p>
                  <p className="text-2xl font-bold text-neutral-900">$2,500</p>
                </div>
                <div>
                  <p className="text-xs text-neutral-600">Capacity</p>
                  <p className="text-2xl font-bold text-neutral-900">500</p>
                </div>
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
            <li>• Maintain clear visual hierarchy with heading levels</li>
            <li>• Use consistent text colors across the application</li>
            <li>• Regular (text-base) for body, small (text-sm) for secondary</li>
            <li>• Bold for emphasis, semibold for headings</li>
            <li>• Neutral-900 for primary text, neutral-600 for muted</li>
            <li>• Leading-relaxed for better readability in paragraphs</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
