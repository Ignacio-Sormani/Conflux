"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectLabel,
  SelectGroup,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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

export default function FormControlsDemo() {
  const [space, setSpace] = useState("");
  const [amenities, setAmenities] = useState({
    wifi: false,
    parking: false,
    catering: false,
    av: false,
  });
  const [eventType, setEventType] = useState("");

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Form Controls</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Select dropdowns, checkboxes, and radio buttons for Conflux forms.
          </p>
        </div>

        {/* Select Dropdown */}
        <DemoSection
          title="Select Dropdown"
          description="Choose from a list of options"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label htmlFor="space-select">Select a Space</Label>
              <Select value={space} onValueChange={setSpace}>
                <SelectTrigger id="space-select" className="mt-1.5">
                  <SelectValue placeholder="Choose a space..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Conference Rooms</SelectLabel>
                    <SelectItem value="hall-a">Conference Hall A</SelectItem>
                    <SelectItem value="hall-b">Conference Hall B</SelectItem>
                    <SelectItem value="meeting-room">Meeting Room</SelectItem>
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>Event Spaces</SelectLabel>
                    <SelectItem value="ballroom">Grand Ballroom</SelectItem>
                    <SelectItem value="garden">Outdoor Garden</SelectItem>
                    <SelectItem value="terrace">Rooftop Terrace</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="capacity-select">Capacity Range</Label>
              <Select>
                <SelectTrigger id="capacity-select" className="mt-1.5">
                  <SelectValue placeholder="Select capacity..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0-50">Up to 50 guests</SelectItem>
                  <SelectItem value="50-100">50-100 guests</SelectItem>
                  <SelectItem value="100-200">100-200 guests</SelectItem>
                  <SelectItem value="200-500">200-500 guests</SelectItem>
                  <SelectItem value="500+">500+ guests</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="disabled-select">Disabled Select</Label>
              <Select disabled>
                <SelectTrigger id="disabled-select" className="mt-1.5">
                  <SelectValue placeholder="This is disabled" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="option1">Option 1</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <CodeBlock
            code={`<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="Choose..." />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Group Label</SelectLabel>
      <SelectItem value="option1">Option 1</SelectItem>
      <SelectItem value="option2">Option 2</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>`}
          />
        </DemoSection>

        {/* Checkboxes */}
        <DemoSection
          title="Checkboxes"
          description="Select multiple options"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label className="mb-3 block">Amenities Required</Label>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="wifi"
                    checked={amenities.wifi}
                    onCheckedChange={(checked) =>
                      setAmenities({ ...amenities, wifi: checked as boolean })
                    }
                  />
                  <Label htmlFor="wifi" className="cursor-pointer">
                    WiFi Access
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="parking"
                    checked={amenities.parking}
                    onCheckedChange={(checked) =>
                      setAmenities({ ...amenities, parking: checked as boolean })
                    }
                  />
                  <Label htmlFor="parking" className="cursor-pointer">
                    Parking
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="catering"
                    checked={amenities.catering}
                    onCheckedChange={(checked) =>
                      setAmenities({ ...amenities, catering: checked as boolean })
                    }
                  />
                  <Label htmlFor="catering" className="cursor-pointer">
                    Catering Services
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="av"
                    checked={amenities.av}
                    onCheckedChange={(checked) =>
                      setAmenities({ ...amenities, av: checked as boolean })
                    }
                  />
                  <Label htmlFor="av" className="cursor-pointer">
                    AV Equipment
                  </Label>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center gap-2">
                <Checkbox id="terms" />
                <Label htmlFor="terms" className="cursor-pointer text-sm">
                  I agree to the terms and conditions
                </Label>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center gap-2">
                <Checkbox id="disabled" disabled />
                <Label htmlFor="disabled" className="text-sm">
                  Disabled checkbox
                </Label>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`const [checked, setChecked] = useState(false);

<div className="flex items-center gap-2">
  <Checkbox
    id="option"
    checked={checked}
    onCheckedChange={setChecked}
  />
  <Label htmlFor="option">Option Label</Label>
</div>`}
          />
        </DemoSection>

        {/* Radio Buttons */}
        <DemoSection
          title="Radio Buttons"
          description="Choose one option from a group"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label className="mb-3 block">Event Type</Label>
              <RadioGroup value={eventType} onValueChange={setEventType}>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="corporate" id="corporate" />
                  <Label htmlFor="corporate" className="cursor-pointer">
                    Corporate Event
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="wedding" id="wedding" />
                  <Label htmlFor="wedding" className="cursor-pointer">
                    Wedding
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="conference" id="conference" />
                  <Label htmlFor="conference" className="cursor-pointer">
                    Conference
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="social" id="social" />
                  <Label htmlFor="social" className="cursor-pointer">
                    Social Gathering
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="other" id="other" />
                  <Label htmlFor="other" className="cursor-pointer">
                    Other
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="border-t pt-4">
              <Label className="mb-3 block">Payment Method</Label>
              <RadioGroup defaultValue="card">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card" className="cursor-pointer">
                    Credit/Debit Card
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="bank" id="bank" />
                  <Label htmlFor="bank" className="cursor-pointer">
                    Bank Transfer
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash" className="cursor-pointer">
                    Cash
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="border-t pt-4">
              <Label className="mb-3 block">Disabled Options</Label>
              <RadioGroup disabled>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="option1" id="disabled1" />
                  <Label htmlFor="disabled1">Disabled Option 1</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="option2" id="disabled2" />
                  <Label htmlFor="disabled2">Disabled Option 2</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          <CodeBlock
            code={`const [value, setValue] = useState("");

<RadioGroup value={value} onValueChange={setValue}>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="option1" id="option1" />
    <Label htmlFor="option1">Option 1</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem value="option2" id="option2" />
    <Label htmlFor="option2">Option 2</Label>
  </div>
</RadioGroup>`}
          />
        </DemoSection>

        {/* Combined Example */}
        <DemoSection title="Booking Form Example">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle>Book a Space</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="booking-space">Select Space</Label>
                <Select>
                  <SelectTrigger id="booking-space" className="mt-1.5">
                    <SelectValue placeholder="Choose a space..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hall-a">Conference Hall A</SelectItem>
                    <SelectItem value="ballroom">Grand Ballroom</SelectItem>
                    <SelectItem value="garden">Outdoor Garden</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="mb-3 block">Amenities</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Checkbox id="booking-wifi" />
                    <Label htmlFor="booking-wifi" className="cursor-pointer text-sm">
                      WiFi
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="booking-catering" />
                    <Label htmlFor="booking-catering" className="cursor-pointer text-sm">
                      Catering
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox id="booking-av" />
                    <Label htmlFor="booking-av" className="cursor-pointer text-sm">
                      AV Equipment
                    </Label>
                  </div>
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Event Duration</Label>
                <RadioGroup defaultValue="half">
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="half" id="half-day" />
                    <Label htmlFor="half-day" className="cursor-pointer text-sm">
                      Half Day
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="full" id="full-day" />
                    <Label htmlFor="full-day" className="cursor-pointer text-sm">
                      Full Day
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="multi" id="multi-day" />
                    <Label htmlFor="multi-day" className="cursor-pointer text-sm">
                      Multiple Days
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button variant="gradient" className="w-full">
                Submit Booking
              </Button>
            </CardContent>
          </Card>
        </DemoSection>
      </div>
    </div>
  );
}
