"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Wifi, Mic, Coffee, Car, Calendar, DollarSign } from "lucide-react";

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

export default function AccordionDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Accordion</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Collapsible content sections for organizing information in Conflux.
          </p>
        </div>

        {/* Basic Accordion */}
        <DemoSection
          title="Basic Accordion"
          description="Simple collapsible sections"
        >
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>What is Conflux?</AccordionTrigger>
              <AccordionContent>
                Conflux is an event space booking and management platform that
                connects clients with venues for their events.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>How do I book a space?</AccordionTrigger>
              <AccordionContent>
                Browse available spaces, select your preferred date and time, then
                submit a booking request. Admins will review and approve your
                request.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>What payment methods are accepted?</AccordionTrigger>
              <AccordionContent>
                We accept all major credit cards, debit cards, and bank transfers.
                Payment is processed securely through our platform.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <CodeBlock
            code={`<Accordion type="single" collapsible>
  <AccordionItem value="item-1">
    <AccordionTrigger>Question</AccordionTrigger>
    <AccordionContent>
      Answer goes here...
    </AccordionContent>
  </AccordionItem>
</Accordion>`}
          />
        </DemoSection>

        {/* Space Details Accordion */}
        <DemoSection
          title="Space Details Accordion"
          description="Organize venue information"
        >
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">Grand Conference Hall</CardTitle>
                  <p className="mt-1 text-neutral-600">
                    Downtown Convention Center, New York
                  </p>
                </div>
                <Badge variant="confirmed">Available</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="overview">
                  <AccordionTrigger>Overview</AccordionTrigger>
                  <AccordionContent>
                    <p className="leading-relaxed">
                      Modern conference space perfect for corporate events, seminars,
                      and workshops. Features state-of-the-art AV equipment,
                      high-speed WiFi, and flexible seating arrangements for up to
                      500 attendees.
                    </p>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="amenities">
                  <AccordionTrigger>Amenities & Features</AccordionTrigger>
                  <AccordionContent>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-sm text-neutral-700">
                        <Wifi className="h-4 w-4 text-primary-600" />
                        <span>High-Speed WiFi</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-neutral-700">
                        <Mic className="h-4 w-4 text-primary-600" />
                        <span>AV Equipment</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-neutral-700">
                        <Coffee className="h-4 w-4 text-primary-600" />
                        <span>Catering Available</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-neutral-700">
                        <Car className="h-4 w-4 text-primary-600" />
                        <span>Parking (200 spots)</span>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="pricing">
                  <AccordionTrigger>Pricing & Availability</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-neutral-900">
                          $2,500
                        </span>
                        <span className="text-sm text-neutral-600">/ day</span>
                      </div>
                      <Separator />
                      <div className="grid gap-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Weekday rate</span>
                          <span className="font-medium">$2,500</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Weekend rate</span>
                          <span className="font-medium">$3,000 (+20%)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-neutral-600">Setup fee</span>
                          <span className="font-medium">$500 (one-time)</span>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="policies">
                  <AccordionTrigger>Policies & Rules</AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-2 text-sm text-neutral-700">
                      <li>• Booking must be made at least 7 days in advance</li>
                      <li>• Cancellation allowed up to 48 hours before event</li>
                      <li>• Maximum capacity: 500 people (theater style)</li>
                      <li>• No smoking or open flames allowed</li>
                      <li>• Cleanup included in daily rate</li>
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
          <CodeBlock
            code={`<Accordion type="single" collapsible>
  <AccordionItem value="overview">
    <AccordionTrigger>Overview</AccordionTrigger>
    <AccordionContent>
      Space description and details...
    </AccordionContent>
  </AccordionItem>
  
  <AccordionItem value="amenities">
    <AccordionTrigger>Amenities</AccordionTrigger>
    <AccordionContent>
      List of amenities...
    </AccordionContent>
  </AccordionItem>
</Accordion>`}
          />
        </DemoSection>

        {/* FAQ Accordion */}
        <DemoSection title="FAQ Section">
          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible>
                <AccordionItem value="booking">
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      How far in advance can I book?
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    You can book spaces up to 12 months in advance. We recommend
                    booking at least 2-4 weeks ahead for popular venues.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="payment">
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      When is payment required?
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    A 50% deposit is required upon booking confirmation. The
                    remaining balance is due 7 days before the event date.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="cancellation">
                  <AccordionTrigger>What is the cancellation policy?</AccordionTrigger>
                  <AccordionContent>
                    Free cancellation up to 48 hours before your event. Cancellations
                    within 48 hours receive a 50% refund. No refund for same-day
                    cancellations.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use for organizing detailed information into sections</li>
            <li>• Perfect for FAQs, space details, and policies</li>
            <li>• Keep trigger labels concise and descriptive</li>
            <li>• Group related information under each section</li>
            <li>• Use icons to enhance visual hierarchy</li>
            <li>• Single type for one section open at a time</li>
          </ul>
        </div>
      </div>
    </div>
  );
}