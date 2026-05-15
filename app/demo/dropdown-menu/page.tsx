"use client";

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User,
  Settings,
  LogOut,
  MoreVertical,
  Download,
  Trash2,
  Edit,
  Eye,
  Filter,
  ChevronDown,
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

export default function DropdownMenuDemo() {
  const [amenities, setAmenities] = useState({
    wifi: false,
    parking: true,
    catering: false,
  });
  const [sortBy, setSortBy] = useState("date");

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Dropdown Menu</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Simple dropdown menus for actions and options in Conflux.
          </p>
        </div>

        {/* Basic Menu */}
        <DemoSection
          title="Basic Menu"
          description="Simple dropdown with actions"
        >
          <div className="flex gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Options
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>
                  <Eye className="mr-2 h-4 w-4" />
                  View
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Edit</DropdownMenuItem>
                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <CodeBlock
            code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button>Options</Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem>
      <Icon />
      Action
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive">
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
          />
        </DemoSection>

        {/* User Menu */}
        <DemoSection
          title="User Menu"
          description="Account dropdown with avatar"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2">
                <Avatar size="sm">
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <span>John Doe</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <CodeBlock
            code={`<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost">
      <Avatar>...</Avatar>
      John Doe
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuLabel>My Account</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Settings</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem>Log Out</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>`}
          />
        </DemoSection>

        {/* Checkbox Items */}
        <DemoSection
          title="Checkbox Items"
          description="Multi-select options with checkboxes"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                Filter Amenities
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Amenities</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                checked={amenities.wifi}
                onCheckedChange={(checked) =>
                  setAmenities({ ...amenities, wifi: checked as boolean })
                }
              >
                WiFi
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={amenities.parking}
                onCheckedChange={(checked) =>
                  setAmenities({ ...amenities, parking: checked as boolean })
                }
              >
                Parking
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={amenities.catering}
                onCheckedChange={(checked) =>
                  setAmenities({ ...amenities, catering: checked as boolean })
                }
              >
                Catering
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <CodeBlock
            code={`const [checked, setChecked] = useState(false);

<DropdownMenuCheckboxItem
  checked={checked}
  onCheckedChange={setChecked}
>
  Option
</DropdownMenuCheckboxItem>`}
          />
        </DemoSection>

        {/* Radio Items */}
        <DemoSection
          title="Radio Items"
          description="Single-select options with radio buttons"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Sort by: {sortBy === "date" ? "Date" : sortBy === "price" ? "Price" : "Name"}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>Sort By</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="price">Price</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="capacity">Capacity</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <CodeBlock
            code={`const [value, setValue] = useState("date");

<DropdownMenuRadioGroup value={value} onValueChange={setValue}>
  <DropdownMenuRadioItem value="date">
    Date
  </DropdownMenuRadioItem>
  <DropdownMenuRadioItem value="name">
    Name
  </DropdownMenuRadioItem>
</DropdownMenuRadioGroup>`}
          />
        </DemoSection>

        {/* Conflux Examples */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world examples from the platform"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Booking Actions */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Booking Actions</h3>
              <div className="flex items-center justify-between rounded-lg bg-neutral-50 p-4">
                <div>
                  <p className="font-medium">Tech Conference 2024</p>
                  <p className="text-sm text-neutral-600">Conference Hall A</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Booking
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Download className="mr-2 h-4 w-4" />
                      Download Receipt
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Cancel Booking
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Space Filters */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Space Filters</h3>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Filter className="mr-2 h-4 w-4" />
                      Amenities
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Filter by Amenities</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem>WiFi</DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>Parking</DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>Catering</DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem>AV Equipment</DropdownMenuCheckboxItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Sort
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuRadioGroup defaultValue="popular">
                      <DropdownMenuRadioItem value="popular">
                        Most Popular
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="price-low">
                        Price: Low to High
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="price-high">
                        Price: High to Low
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="capacity">
                        Capacity
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </DemoSection>

        {/* Features */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">Features</h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Click outside to close</li>
            <li>• ESC key closes the menu</li>
            <li>• Arrow keys navigate items</li>
            <li>• Enter/Space activates items</li>
            <li>• Checkbox items for multi-select</li>
            <li>• Radio items for single-select</li>
            <li>• Destructive variant for delete actions</li>
            <li>• Align prop for positioning (start/end/center)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
