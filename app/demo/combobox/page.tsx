"use client";

import { useState } from "react";
import { Combobox, ComboboxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { MapPin, Building2, Search } from "lucide-react";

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

const cities: ComboboxOption[] = [
  { value: "nyc", label: "New York City" },
  { value: "la", label: "Los Angeles" },
  { value: "chicago", label: "Chicago" },
  { value: "miami", label: "Miami" },
  { value: "boston", label: "Boston" },
  { value: "sf", label: "San Francisco" },
  { value: "seattle", label: "Seattle" },
  { value: "austin", label: "Austin" },
  { value: "denver", label: "Denver" },
  { value: "portland", label: "Portland" },
];

const spaceCategories: ComboboxOption[] = [
  { value: "conference", label: "Conference Room" },
  { value: "ballroom", label: "Ballroom" },
  { value: "theater", label: "Theater" },
  { value: "outdoor", label: "Outdoor Space" },
  { value: "gallery", label: "Gallery" },
  { value: "rooftop", label: "Rooftop Venue" },
  { value: "warehouse", label: "Warehouse" },
  { value: "studio", label: "Studio" },
];

const institutions: ComboboxOption[] = [
  { value: "1", label: "Downtown Convention Center" },
  { value: "2", label: "Miami Beach Resort" },
  { value: "3", label: "Silicon Valley Center" },
  { value: "4", label: "Grand Hotel & Spa" },
  { value: "5", label: "Tech Innovation Hub" },
];

export default function ComboboxDemo() {
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedInstitution, setSelectedInstitution] = useState("");

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Combobox</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Searchable dropdown selects for long option lists in Conflux.
          </p>
        </div>

        {/* Basic Combobox */}
        <DemoSection
          title="Basic Combobox"
          description="Simple searchable dropdown"
        >
          <div className="space-y-4">
            <div className="max-w-sm">
              <Label>Select City</Label>
              <Combobox
                options={cities}
                value={selectedCity}
                onValueChange={setSelectedCity}
                placeholder="Choose a city..."
                searchPlaceholder="Search cities..."
                emptyText="No city found."
                className="mt-2"
              />
            </div>
            {selectedCity && (
              <p className="text-sm text-neutral-600">
                Selected:{" "}
                <span className="font-medium text-neutral-900">
                  {cities.find((c) => c.value === selectedCity)?.label}
                </span>
              </p>
            )}
          </div>
          <CodeBlock
            code={`const cities: ComboboxOption[] = [
  { value: "nyc", label: "New York City" },
  { value: "la", label: "Los Angeles" },
];

const [selectedCity, setSelectedCity] = useState("");

<Combobox
  options={cities}
  value={selectedCity}
  onValueChange={setSelectedCity}
  placeholder="Choose a city..."
  searchPlaceholder="Search cities..."
  emptyText="No city found."
/>`}
          />
        </DemoSection>

        {/* Multiple Comboboxes */}
        <DemoSection
          title="Multiple Comboboxes"
          description="Use multiple selects together"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <Label>Select City</Label>
                <Combobox
                  options={cities}
                  value={selectedCity}
                  onValueChange={setSelectedCity}
                  placeholder="Choose a city..."
                  searchPlaceholder="Search cities..."
                  emptyText="No city found."
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Space Category</Label>
                <Combobox
                  options={spaceCategories}
                  value={selectedCategory}
                  onValueChange={setSelectedCategory}
                  placeholder="Select category..."
                  searchPlaceholder="Search categories..."
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Institution</Label>
                <Combobox
                  options={institutions}
                  value={selectedInstitution}
                  onValueChange={setSelectedInstitution}
                  placeholder="Select institution..."
                  searchPlaceholder="Search institutions..."
                  className="mt-2"
                />
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Selected Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">City:</span>
                  <span className="font-medium text-neutral-900">
                    {selectedCity
                      ? cities.find((c) => c.value === selectedCity)?.label
                      : "Not selected"}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">Category:</span>
                  <span className="font-medium text-neutral-900">
                    {selectedCategory
                      ? spaceCategories.find((c) => c.value === selectedCategory)
                          ?.label
                      : "Not selected"}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">Institution:</span>
                  <span className="font-medium text-neutral-900">
                    {selectedInstitution
                      ? institutions.find(
                          (i) => i.value === selectedInstitution
                        )?.label
                      : "Not selected"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
          <CodeBlock
            code={`<div className="space-y-4">
  <Combobox
    options={cities}
    value={selectedCity}
    onValueChange={setSelectedCity}
    placeholder="Choose a city..."
  />
  
  <Combobox
    options={categories}
    value={selectedCategory}
    onValueChange={setSelectedCategory}
    placeholder="Select category..."
  />
</div>`}
          />
        </DemoSection>

        {/* Filter Panel Example */}
        <DemoSection title="Complete Filter Panel">
          <Card variant="elevated">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Search Event Spaces
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Location
                  </Label>
                  <Combobox
                    options={cities}
                    value={selectedCity}
                    onValueChange={setSelectedCity}
                    placeholder="Select city..."
                    searchPlaceholder="Search cities..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Space Type
                  </Label>
                  <Combobox
                    options={spaceCategories}
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                    placeholder="Select category..."
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Institution</Label>
                <Combobox
                  options={institutions}
                  value={selectedInstitution}
                  onValueChange={setSelectedInstitution}
                  placeholder="Select institution..."
                  searchPlaceholder="Search institutions..."
                />
              </div>

              <Separator />

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setSelectedCity("");
                    setSelectedCategory("");
                    setSelectedInstitution("");
                    toast.info("Filters cleared");
                  }}
                >
                  Clear All
                </Button>
                <Button
                  variant="gradient"
                  className="flex-1"
                  onClick={() => {
                    const filters = [
                      selectedCity && cities.find((c) => c.value === selectedCity)?.label,
                      selectedCategory && spaceCategories.find((c) => c.value === selectedCategory)?.label,
                      selectedInstitution && institutions.find((i) => i.value === selectedInstitution)?.label,
                    ].filter(Boolean);
                    
                    toast.success("Searching spaces...", {
                      description: filters.length > 0 ? filters.join(" • ") : "All spaces",
                    });
                  }}
                >
                  Search Spaces
                </Button>
              </div>
            </CardContent>
          </Card>
        </DemoSection>

        {/* Form Example */}
        <DemoSection title="Create Space Form Example">
          <Card>
            <CardHeader>
              <CardTitle>New Event Space</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>
                    Institution <span className="text-error-500">*</span>
                  </Label>
                  <Combobox
                    options={institutions}
                    value={selectedInstitution}
                    onValueChange={setSelectedInstitution}
                    placeholder="Select institution..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>
                    Category <span className="text-error-500">*</span>
                  </Label>
                  <Combobox
                    options={spaceCategories}
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                    placeholder="Select category..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>
                  City <span className="text-error-500">*</span>
                </Label>
                <Combobox
                  options={cities}
                  value={selectedCity}
                  onValueChange={setSelectedCity}
                  placeholder="Choose a city..."
                  searchPlaceholder="Search cities..."
                />
              </div>

              <Separator />

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  Cancel
                </Button>
                <Button
                  variant="gradient"
                  className="flex-1"
                  onClick={() => {
                    if (!selectedCity || !selectedCategory || !selectedInstitution) {
                      toast.error("Please fill all required fields");
                      return;
                    }
                    toast.success("Space created successfully!");
                  }}
                >
                  Create Space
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
            <li>• Use combobox for lists with 10+ items</li>
            <li>• Add search functionality for better UX</li>
            <li>• Provide clear placeholder text</li>
            <li>• Show helpful empty state when no results</li>
            <li>• Use for cities, categories, institutions, etc.</li>
            <li>• Label required fields clearly</li>
            <li>• Allow clearing selection when appropriate</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
