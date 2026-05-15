"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Search,
  Mail,
  Lock,
  User,
  Calendar,
  DollarSign,
  MapPin,
  Phone,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react";
import { useState } from "react";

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

export default function InputsDemo() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState<boolean | null>(null);

  const validateEmail = (value: string) => {
    if (!value) {
      setIsEmailValid(null);
      return;
    }
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    setIsEmailValid(isValid);
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Input Fields</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Form input components with variants, sizes, icons, and validation
            states for Conflux.
          </p>
        </div>

        {/* Basic Inputs */}
        <DemoSection
          title="Basic Input"
          description="Standard text inputs with different states"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="email-basic">Email</Label>
              <Input
                id="email-basic"
                type="email"
                placeholder="you@example.com"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="disabled">Disabled Input</Label>
              <Input
                id="disabled"
                type="text"
                placeholder="Disabled field"
                disabled
                className="mt-1.5"
              />
            </div>
          </div>
          <CodeBlock
            code={`<Label htmlFor="name">Full Name</Label>
<Input
  id="name"
  type="text"
  placeholder="Enter your name"
/>`}
          />
        </DemoSection>

        {/* Sizes */}
        <DemoSection
          title="Input Sizes"
          description="Three size options for different contexts"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label>Small</Label>
              <Input
                inputSize="sm"
                placeholder="Small input"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Medium (Default)</Label>
              <Input
                inputSize="md"
                placeholder="Medium input"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Large</Label>
              <Input
                inputSize="lg"
                placeholder="Large input"
                className="mt-1.5"
              />
            </div>
          </div>
          <CodeBlock
            code={`<Input inputSize="sm" placeholder="Small" />
<Input inputSize="md" placeholder="Medium" />
<Input inputSize="lg" placeholder="Large" />`}
          />
        </DemoSection>

        {/* With Icons */}
        <DemoSection
          title="Inputs with Icons"
          description="Left and right icon positions for visual context"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                type="text"
                placeholder="Search spaces..."
                leftIcon={<Search />}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="email-icon">Email</Label>
              <Input
                id="email-icon"
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail />}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                type="text"
                placeholder="Enter location"
                leftIcon={<MapPin />}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                placeholder="0.00"
                leftIcon={<DollarSign />}
                className="mt-1.5"
              />
            </div>
          </div>
          <CodeBlock
            code={`<Input
  type="text"
  placeholder="Search..."
  leftIcon={<Search />}
/>
<Input
  type="email"
  placeholder="Email"
  leftIcon={<Mail />}
/>`}
          />
        </DemoSection>

        {/* Validation States */}
        <DemoSection
          title="Validation States"
          description="Error and success states for form validation"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label htmlFor="email-validation">Email with Validation</Label>
              <Input
                id="email-validation"
                type="email"
                placeholder="you@example.com"
                leftIcon={<Mail />}
                rightIcon={
                  isEmailValid === true ? (
                    <Check className="text-success-500" />
                  ) : isEmailValid === false ? (
                    <X className="text-error-500" />
                  ) : null
                }
                variant={
                  isEmailValid === true
                    ? "success"
                    : isEmailValid === false
                    ? "error"
                    : "default"
                }
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  validateEmail(e.target.value);
                }}
                className="mt-1.5"
              />
              {isEmailValid === false && (
                <p className="mt-1.5 text-sm text-error-600">
                  Please enter a valid email address
                </p>
              )}
              {isEmailValid === true && (
                <p className="mt-1.5 text-sm text-success-600">
                  Email format is valid
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="error">Error State</Label>
              <Input
                id="error"
                type="text"
                placeholder="This field has an error"
                variant="error"
                className="mt-1.5"
              />
              <p className="mt-1.5 text-sm text-error-600">
                This field is required
              </p>
            </div>
            <div>
              <Label htmlFor="success">Success State</Label>
              <Input
                id="success"
                type="text"
                placeholder="This field is valid"
                variant="success"
                rightIcon={<Check className="text-success-500" />}
                className="mt-1.5"
              />
              <p className="mt-1.5 text-sm text-success-600">
                Looks good!
              </p>
            </div>
          </div>
          <CodeBlock
            code={`<Input
  variant="error"
  placeholder="Error state"
/>
<Input
  variant="success"
  rightIcon={<Check />}
  placeholder="Success state"
/>`}
          />
        </DemoSection>

        {/* Password Input */}
        <DemoSection
          title="Password Input"
          description="Toggle visibility for password fields"
        >
          <div className="max-w-md">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              leftIcon={<Lock />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="cursor-pointer hover:text-neutral-700"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              }
              className="mt-1.5"
            />
          </div>
          <CodeBlock
            code={`const [showPassword, setShowPassword] = useState(false);

<Input
  type={showPassword ? "text" : "password"}
  leftIcon={<Lock />}
  rightIcon={
    <button onClick={() => setShowPassword(!showPassword)}>
      {showPassword ? <EyeOff /> : <Eye />}
    </button>
  }
/>`}
          />
        </DemoSection>

        {/* Textarea */}
        <DemoSection
          title="Textarea"
          description="Multi-line text input for longer content"
        >
          <div className="max-w-md space-y-4">
            <div>
              <Label htmlFor="description">Event Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your event in detail..."
                rows={4}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes..."
                variant="default"
                rows={3}
                className="mt-1.5"
              />
              <p className="mt-1.5 text-sm text-neutral-600">
                Maximum 500 characters
              </p>
            </div>
            <div>
              <Label htmlFor="error-textarea">Textarea with Error</Label>
              <Textarea
                id="error-textarea"
                placeholder="This field is required"
                variant="error"
                rows={3}
                className="mt-1.5"
              />
              <p className="mt-1.5 text-sm text-error-600">
                Please provide a description
              </p>
            </div>
          </div>
          <CodeBlock
            code={`<Label htmlFor="description">Description</Label>
<Textarea
  id="description"
  placeholder="Enter description..."
  rows={4}
/>`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Real-world form examples from the platform"
        >
          <div className="grid gap-6 md:grid-cols-2">
            {/* Booking Form */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Booking Form</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="event-name">Event Name</Label>
                  <Input
                    id="event-name"
                    placeholder="Corporate Annual Meeting"
                    leftIcon={<Calendar />}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="attendees">Expected Attendees</Label>
                  <Input
                    id="attendees"
                    type="number"
                    placeholder="100"
                    leftIcon={<User />}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="budget">Budget</Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="5000"
                    leftIcon={<DollarSign />}
                    className="mt-1.5"
                  />
                </div>
                <Button variant="gradient" className="w-full">
                  Submit Booking Request
                </Button>
              </div>
            </div>

            {/* Search Form */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Search Spaces</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="search-query">Search</Label>
                  <Input
                    id="search-query"
                    placeholder="Conference room, ballroom..."
                    leftIcon={<Search />}
                    inputSize="lg"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="location-search">Location</Label>
                  <Input
                    id="location-search"
                    placeholder="Downtown, City Center..."
                    leftIcon={<MapPin />}
                    className="mt-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="min-capacity">Min Capacity</Label>
                    <Input
                      id="min-capacity"
                      type="number"
                      placeholder="50"
                      inputSize="sm"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="max-price">Max Price</Label>
                    <Input
                      id="max-price"
                      type="number"
                      placeholder="10000"
                      leftIcon={<DollarSign />}
                      inputSize="sm"
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <Button variant="default" className="w-full">
                  Search Spaces
                </Button>
              </div>
            </div>

            {/* Contact Form */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Contact Admin</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="contact-name">Your Name</Label>
                  <Input
                    id="contact-name"
                    placeholder="John Doe"
                    leftIcon={<User />}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="john@example.com"
                    leftIcon={<Mail />}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-phone">Phone (Optional)</Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    leftIcon={<Phone />}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="How can we help you?"
                    rows={4}
                    className="mt-1.5"
                  />
                </div>
                <Button variant="secondary" className="w-full">
                  Send Message
                </Button>
              </div>
            </div>

            {/* Login Form */}
            <div className="rounded-lg border-2 border-neutral-200 p-6">
              <h3 className="mb-4 text-lg font-semibold">Login</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="you@example.com"
                    leftIcon={<Mail />}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    leftIcon={<Lock />}
                    className="mt-1.5"
                  />
                </div>
                <Button variant="gradient" className="w-full">
                  Sign In
                </Button>
                <p className="text-center text-sm text-neutral-600">
                  Don't have an account?{" "}
                  <a href="#" className="font-medium text-primary-600 hover:text-primary-700">
                    Register
                  </a>
                </p>
              </div>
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
            <li>• Always pair inputs with labels using htmlFor and id attributes</li>
            <li>• Use appropriate input types (email, tel, number, etc.) for better UX</li>
            <li>• Provide clear error messages below the input field</li>
            <li>• Use placeholder text as a hint, not as a label replacement</li>
            <li>• Icon-only buttons (like password toggle) should have aria-label</li>
            <li>• Disabled inputs should explain why they're disabled</li>
            <li>• Required fields should be marked with required attribute</li>
            <li>• Use autocomplete attributes for better form filling</li>
            <li>• Validation states use both color and icons (not color alone)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
