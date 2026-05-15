"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { DollarSign, Users, Star } from "lucide-react";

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

export default function SliderDemo() {
  const [priceRange, setPriceRange] = useState([500, 3000]);
  const [capacityRange, setCapacityRange] = useState([50, 500]);
  const [singleValue, setSingleValue] = useState([2500]);
  const [rating, setRating] = useState([4]);

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Slider</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Range sliders for filtering numeric values in Conflux.
          </p>
        </div>

        {/* Single Value Slider */}
        <DemoSection
          title="Single Value Slider"
          description="Select a single value"
        >
          <div className="max-w-md space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Maximum Price</Label>
                <Badge variant="outline">
                  ${singleValue[0].toLocaleString()}
                </Badge>
              </div>
              <Slider
                min={0}
                max={5000}
                step={100}
                value={singleValue}
                onValueChange={setSingleValue}
              />
              <div className="flex justify-between text-xs text-neutral-500">
                <span>$0</span>
                <span>$5,000</span>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`const [value, setValue] = useState([2500]);

<Slider
  min={0}
  max={5000}
  step={100}
  value={value}
  onValueChange={setValue}
/>`}
          />
        </DemoSection>

        {/* Range Slider */}
        <DemoSection
          title="Range Slider"
          description="Select a range between two values"
        >
          <div className="max-w-md space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Price Range</Label>
                <Badge variant="outline">
                  ${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}
                </Badge>
              </div>
              <Slider
                min={0}
                max={5000}
                step={100}
                value={priceRange}
                onValueChange={setPriceRange}
              />
              <div className="flex justify-between text-xs text-neutral-500">
                <span>$0</span>
                <span>$5,000</span>
              </div>
            </div>
          </div>
          <CodeBlock
            code={`const [priceRange, setPriceRange] = useState([500, 3000]);

<Slider
  min={0}
  max={5000}
  step={100}
  value={priceRange}
  onValueChange={setPriceRange}
/>`}
          />
        </DemoSection>

        {/* Complete Filter Panel */}
        <DemoSection title="Complete Filter Panel">
          <Card variant="elevated">
            <CardHeader>
              <CardTitle>Filter Event Spaces</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Price Range
                  </Label>
                  <Badge variant="outline">
                    ${priceRange[0].toLocaleString()} - ${priceRange[1].toLocaleString()}
                  </Badge>
                </div>
                <Slider
                  min={0}
                  max={5000}
                  step={100}
                  value={priceRange}
                  onValueChange={setPriceRange}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-neutral-500">
                  <span>$0</span>
                  <span>$5,000</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Capacity
                  </Label>
                  <Badge variant="outline">
                    {capacityRange[0]} - {capacityRange[1]} people
                  </Badge>
                </div>
                <Slider
                  min={0}
                  max={1000}
                  step={10}
                  value={capacityRange}
                  onValueChange={setCapacityRange}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-neutral-500">
                  <span>0</span>
                  <span>1,000</span>
                </div>
              </div>

              <Separator />

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setPriceRange([0, 5000]);
                    setCapacityRange([0, 1000]);
                    setRating([0]);
                    toast.info("Filters reset");
                  }}
                  className="flex-1"
                >
                  Reset
                </Button>
                <Button
                  variant="gradient"
                  onClick={() =>
                    toast.success("Filters applied", {
                      description: `${priceRange[0]}-${priceRange[1]} • ${capacityRange[0]}-${capacityRange[1]} people`,
                    })
                  }
                  className="flex-1"
                >
                  Apply Filters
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
            <li>• Use for numeric ranges (price, capacity, ratings)</li>
            <li>• Show current values clearly with badges or labels</li>
            <li>• Display min/max values below the slider</li>
            <li>• Use appropriate step values (100 for price, 10 for capacity)</li>
            <li>• Combine multiple sliders for advanced filtering</li>
            <li>• Add reset button to clear filters easily</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
