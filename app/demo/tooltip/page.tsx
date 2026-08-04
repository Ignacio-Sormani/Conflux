"use client";

import {
  Tooltip as TooltipRoot,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Info, HelpCircle, Settings, User, Calendar, MapPin } from "lucide-react";

// Demo-only convenience wrapper adapting the composition-based Tooltip to a
// single `content` prop, keeping the showcase markup concise.
function Tooltip({
  content,
  children,
}: {
  content: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <TooltipRoot>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{content}</TooltipContent>
    </TooltipRoot>
  );
}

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

export default function TooltipDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Tooltip</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Contextual hover tooltips for additional information in Conflux.
          </p>
        </div>

        {/* Basic Tooltips */}
        <DemoSection title="Basic Tooltips" description="Simple hover tooltips">
          <div className="flex flex-wrap gap-4">
            <Tooltip content="This is a helpful tooltip">
              <Button variant="outline">Hover me</Button>
            </Tooltip>
            <Tooltip content="Add a new event space">
              <Button variant="gradient">Create Space</Button>
            </Tooltip>
            <Tooltip content="More information about this feature">
              <Button variant="ghost" size="icon">
                <Info className="h-5 w-5" />
              </Button>
            </Tooltip>
          </div>
          <CodeBlock
            code={`<Tooltip content="This is helpful info">
  <Button>Hover me</Button>
</Tooltip>`}
          />
        </DemoSection>

        {/* Icon Tooltips */}
        <DemoSection
          title="Icon Tooltips"
          description="Tooltips on icon-only buttons"
        >
          <div className="flex flex-wrap gap-4">
            <Tooltip content="Get help and support">
              <Button variant="ghost" size="icon">
                <HelpCircle className="h-5 w-5" />
              </Button>
            </Tooltip>
            <Tooltip content="Open settings panel">
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
              </Button>
            </Tooltip>
            <Tooltip content="View your profile">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </Tooltip>
            <Tooltip content="View calendar">
              <Button variant="ghost" size="icon">
                <Calendar className="h-5 w-5" />
              </Button>
            </Tooltip>
          </div>
          <CodeBlock
            code={`<Tooltip content="Get help and support">
  <Button variant="ghost" size="icon">
    <HelpCircle className="h-5 w-5" />
  </Button>
</Tooltip>`}
          />
        </DemoSection>

        {/* Informational Tooltips */}
        <DemoSection
          title="Informational Tooltips"
          description="Provide context and explanations"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Booking Details
                <Tooltip content="Information about your upcoming event reservation">
                  <Info className="h-4 w-4 text-neutral-400 cursor-help" />
                </Tooltip>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-600">Capacity</span>
                  <Tooltip content="Maximum number of attendees allowed in this space">
                    <Info className="h-3.5 w-3.5 text-neutral-400 cursor-help" />
                  </Tooltip>
                </div>
                <span className="font-medium">500 people</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-600">Setup Fee</span>
                  <Tooltip content="One-time fee for space preparation and equipment setup">
                    <Info className="h-3.5 w-3.5 text-neutral-400 cursor-help" />
                  </Tooltip>
                </div>
                <span className="font-medium">$500</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-600">Cancellation</span>
                  <Tooltip content="Full refund if cancelled 48+ hours before event">
                    <Info className="h-3.5 w-3.5 text-neutral-400 cursor-help" />
                  </Tooltip>
                </div>
                <span className="font-medium">48h policy</span>
              </div>
            </CardContent>
          </Card>
          <CodeBlock
            code={`<div className="flex items-center gap-2">
  <span>Capacity</span>
  <Tooltip content="Maximum number of attendees">
    <Info className="h-4 w-4" />
  </Tooltip>
</div>`}
          />
        </DemoSection>

        {/* Badge Tooltips */}
        <DemoSection
          title="Badge Tooltips"
          description="Explain status badges"
        >
          <div className="flex flex-wrap gap-3">
            <Tooltip content="Booking confirmed and space reserved">
              <Badge variant="confirmed" className="cursor-help">
                Confirmed
              </Badge>
            </Tooltip>
            <Tooltip content="Awaiting admin approval">
              <Badge variant="default" className="cursor-help">
                Pending
              </Badge>
            </Tooltip>
            <Tooltip content="Booking cancelled by client">
              <Badge variant="cancelled" className="cursor-help">
                Cancelled
              </Badge>
            </Tooltip>
            <Tooltip content="Event has been completed">
              <Badge variant="outline" className="cursor-help">
                Completed
              </Badge>
            </Tooltip>
          </div>
          <CodeBlock
            code={`<Tooltip content="Booking confirmed">
  <Badge variant="confirmed">Confirmed</Badge>
</Tooltip>`}
          />
        </DemoSection>

        {/* Space Card Example */}
        <DemoSection title="Space Card with Tooltips">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Grand Conference Hall
                    <Tooltip content="Premium verified venue">
                      <Badge variant="info" className="cursor-help">
                        Premium
                      </Badge>
                    </Tooltip>
                  </CardTitle>
                  <div className="mt-2 flex items-center gap-4 text-sm text-neutral-600">
                    <Tooltip content="Location: Downtown Convention Center">
                      <div className="flex items-center gap-1 cursor-help">
                        <MapPin className="h-4 w-4" />
                        <span>New York, NY</span>
                      </div>
                    </Tooltip>
                    <Tooltip content="Accommodates up to 500 guests">
                      <div className="flex items-center gap-1 cursor-help">
                        <User className="h-4 w-4" />
                        <span>500 capacity</span>
                      </div>
                    </Tooltip>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <Tooltip content="Price per day, excluding setup fees">
                  <div className="cursor-help">
                    <span className="text-3xl font-bold text-neutral-900">
                      $2,500
                    </span>
                    <span className="text-sm text-neutral-600"> / day</span>
                  </div>
                </Tooltip>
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
            <li>• Keep tooltip text brief and helpful (1-2 sentences max)</li>
            <li>• Use for supplementary info, not critical content</li>
            <li>• Perfect for icon-only buttons and status badges</li>
            <li>• Add cursor-help class to show help cursor</li>
            <li>• Don't hide important actions inside tooltips</li>
            <li>• Ensure tooltips don't cover important content</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
