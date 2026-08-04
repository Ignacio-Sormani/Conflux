"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  Calendar,
  Check,
  Mail,
  Trash2,
  User,
  X,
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

export default function DialogsDemo() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Dialogs & Modals</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Modal dialogs for user interactions, confirmations, and forms in
            Conflux.
          </p>
        </div>

        {/* Dialog Sizes */}
        <DemoSection
          title="Dialog Sizes"
          description="Different sizes for various content types"
        >
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Small Dialog</Button>
              </DialogTrigger>
              <DialogContent size="sm">
                <DialogHeader>
                  <DialogTitle>Small Dialog</DialogTitle>
                  <DialogDescription>
                    This is a small dialog, perfect for simple confirmations.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <p className="text-sm text-neutral-600">
                    Small dialogs work well for quick actions or simple messages.
                  </p>
                </div>
                <DialogFooter>
                  <Button variant="outline" size="sm">
                    Cancel
                  </Button>
                  <Button size="sm">Confirm</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Medium Dialog (Default)</Button>
              </DialogTrigger>
              <DialogContent size="md">
                <DialogHeader>
                  <DialogTitle>Medium Dialog</DialogTitle>
                  <DialogDescription>
                    This is the default medium-sized dialog.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4">
                  <p className="text-sm text-neutral-600">
                    Medium dialogs are ideal for most forms and content.
                  </p>
                </div>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button>Continue</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Large Dialog</Button>
              </DialogTrigger>
              <DialogContent size="lg">
                <DialogHeader>
                  <DialogTitle>Large Dialog</DialogTitle>
                  <DialogDescription>
                    A larger dialog for more complex content.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                  <p className="text-sm text-neutral-600">
                    Large dialogs can accommodate more detailed forms, tables, or
                    rich content.
                  </p>
                  <p className="text-sm text-neutral-600">
                    They provide more space for complex interactions while
                    maintaining focus.
                  </p>
                </div>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">XL Dialog</Button>
              </DialogTrigger>
              <DialogContent size="xl">
                <DialogHeader>
                  <DialogTitle>Extra Large Dialog</DialogTitle>
                  <DialogDescription>
                    Extra large dialog for extensive content or multi-step forms.
                  </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                  <p className="text-sm text-neutral-600">
                    XL dialogs are suitable for comprehensive forms, detailed
                    previews, or multi-column layouts.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-lg border-2 border-neutral-200 p-4">
                      <p className="text-sm font-medium">Column 1</p>
                    </div>
                    <div className="rounded-lg border-2 border-neutral-200 p-4">
                      <p className="text-sm font-medium">Column 2</p>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button variant="gradient">Submit</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <CodeBlock
            code={`<Dialog>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogContent size="md">
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>Description</DialogDescription>
    </DialogHeader>
    {/* Content */}
    <DialogFooter>
      <Button>Action</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
          />
        </DemoSection>

        {/* Confirmation Dialogs */}
        <DemoSection
          title="Confirmation Dialogs"
          description="Simple confirmations for destructive or important actions"
        >
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive" iconLeft={<Trash2 />}>
                  Delete Booking
                </Button>
              </DialogTrigger>
              <DialogContent size="sm">
                <DialogHeader>
                  <DialogTitle>Delete Booking?</DialogTitle>
                  <DialogDescription>
                    This action cannot be undone. The booking will be permanently
                    deleted.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button variant="destructive" iconLeft={<Trash2 />}>
                    Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="success" iconLeft={<Check />}>
                  Approve Booking
                </Button>
              </DialogTrigger>
              <DialogContent size="sm">
                <DialogHeader>
                  <DialogTitle>Approve Booking?</DialogTitle>
                  <DialogDescription>
                    Confirm approval for this booking request. The client will be
                    notified.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button variant="success" iconLeft={<Check />}>
                    Approve
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" iconLeft={<AlertCircle />}>
                  Warning Dialog
                </Button>
              </DialogTrigger>
              <DialogContent size="sm">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <AlertCircle className="size-5 text-warning-500" />
                    Unsaved Changes
                  </DialogTitle>
                  <DialogDescription>
                    You have unsaved changes. Are you sure you want to leave this
                    page?
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline">Stay</Button>
                  <Button variant="destructive">Leave Anyway</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <CodeBlock
            code={`<Dialog>
  <DialogTrigger asChild>
    <Button variant="destructive">Delete</Button>
  </DialogTrigger>
  <DialogContent size="sm">
    <DialogHeader>
      <DialogTitle>Are you sure?</DialogTitle>
      <DialogDescription>
        This action cannot be undone.
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline">Cancel</Button>
      <Button variant="destructive">Delete</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
          />
        </DemoSection>

        {/* Form Dialogs */}
        <DemoSection
          title="Form Dialogs"
          description="Dialogs containing forms for data input"
        >
          <div className="flex flex-wrap gap-3">
            <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
              <DialogTrigger asChild>
                <Button variant="gradient" iconLeft={<Calendar />}>
                  New Booking Request
                </Button>
              </DialogTrigger>
              <DialogContent size="lg">
                <DialogHeader>
                  <DialogTitle>New Booking Request</DialogTitle>
                  <DialogDescription>
                    Fill out the form below to submit a new booking request.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="event-name">Event Name</Label>
                      <Input
                        id="event-name"
                        placeholder="Corporate Annual Meeting"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="event-date">Event Date</Label>
                      <Input
                        id="event-date"
                        type="date"
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="attendees">Expected Attendees</Label>
                      <Input
                        id="attendees"
                        type="number"
                        placeholder="100"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="budget">Budget</Label>
                      <Input
                        id="budget"
                        type="number"
                        placeholder="5000"
                        className="mt-1.5"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Event Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your event..."
                      rows={3}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsBookingOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button variant="gradient" onClick={() => setIsBookingOpen(false)}>
                    Submit Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" iconLeft={<Mail />}>
                  Contact Admin
                </Button>
              </DialogTrigger>
              <DialogContent size="md">
                <DialogHeader>
                  <DialogTitle>Contact Administrator</DialogTitle>
                  <DialogDescription>
                    Send a message to the space administrator.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="name">Your Name</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      leftIcon={<User />}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      leftIcon={<Mail />}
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
                </div>
                <DialogFooter>
                  <Button variant="outline">Cancel</Button>
                  <Button variant="secondary">Send Message</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <CodeBlock
            code={`<Dialog>
  <DialogTrigger asChild>
    <Button>Open Form</Button>
  </DialogTrigger>
  <DialogContent size="lg">
    <DialogHeader>
      <DialogTitle>Form Title</DialogTitle>
      <DialogDescription>Form description</DialogDescription>
    </DialogHeader>
    <div className="space-y-4 py-4">
      <div>
        <Label htmlFor="field">Field Label</Label>
        <Input id="field" />
      </div>
    </div>
    <DialogFooter>
      <Button variant="outline">Cancel</Button>
      <Button>Submit</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
          />
        </DemoSection>

        {/* Info/Success Dialogs */}
        <DemoSection
          title="Success & Info Dialogs"
          description="Feedback dialogs for completed actions"
        >
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="success">Success Dialog</Button>
              </DialogTrigger>
              <DialogContent size="sm">
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="flex size-16 items-center justify-center rounded-full bg-success-100">
                    <Check className="size-8 text-success-600" />
                  </div>
                  <div className="text-center">
                    <DialogTitle className="mb-2">Booking Confirmed!</DialogTitle>
                    <DialogDescription>
                      Your booking request has been successfully submitted. You'll
                      receive a confirmation email shortly.
                    </DialogDescription>
                  </div>
                </div>
                <DialogFooter className="sm:justify-center">
                  <Button variant="success" className="w-full sm:w-auto">
                    View Booking
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger asChild>
                <Button variant="destructive">Error Dialog</Button>
              </DialogTrigger>
              <DialogContent size="sm">
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="flex size-16 items-center justify-center rounded-full bg-error-100">
                    <X className="size-8 text-error-600" />
                  </div>
                  <div className="text-center">
                    <DialogTitle className="mb-2">Booking Failed</DialogTitle>
                    <DialogDescription>
                      We couldn't process your booking request. Please try again
                      or contact support.
                    </DialogDescription>
                  </div>
                </div>
                <DialogFooter className="sm:justify-center gap-2">
                  <Button variant="outline">Contact Support</Button>
                  <Button variant="destructive">Try Again</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <CodeBlock
            code={`<Dialog>
  <DialogTrigger asChild>
    <Button>Show Success</Button>
  </DialogTrigger>
  <DialogContent size="sm">
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="flex size-16 items-center justify-center rounded-full bg-success-100">
        <Check className="size-8 text-success-600" />
      </div>
      <div className="text-center">
        <DialogTitle>Success!</DialogTitle>
        <DialogDescription>Action completed</DialogDescription>
      </div>
    </div>
  </DialogContent>
</Dialog>`}
          />
        </DemoSection>

        {/* Booking Details Dialog */}
        <DemoSection
          title="Booking Details Dialog"
          description="Complex dialog with detailed information"
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">View Booking Details</Button>
            </DialogTrigger>
            <DialogContent size="xl">
              <DialogHeader>
                <DialogTitle>Booking Details</DialogTitle>
                <DialogDescription>
                  Complete information about this booking
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="mb-3 font-semibold text-neutral-900">
                      Event Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Event Name:</span>
                        <span className="font-medium">Tech Conference 2024</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Date:</span>
                        <span className="font-medium">Dec 15, 2024</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Attendees:</span>
                        <span className="font-medium">200 guests</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Status:</span>
                        <Badge variant="confirmed" size="sm">
                          Confirmed
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="mb-3 font-semibold text-neutral-900">
                      Space Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Space:</span>
                        <span className="font-medium">Conference Hall A</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Institution:</span>
                        <span className="font-medium">
                          Downtown Convention Center
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Capacity:</span>
                        <span className="font-medium">200 guests</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-600">Price:</span>
                        <span className="font-bold text-primary-600">$2,500</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="mb-3 font-semibold text-neutral-900">
                    Additional Notes
                  </h4>
                  <p className="text-sm text-neutral-600">
                    Annual technology conference with keynote speakers, workshops,
                    and networking sessions. Requires AV equipment and catering
                    services.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline">Cancel Booking</Button>
                <Button variant="gradient">Modify Booking</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </DemoSection>

        {/* Accessibility Note */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 flex items-center gap-2 text-lg font-semibold text-primary-900">
            <Check className="h-5 w-5" />
            Accessibility & Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Dialogs trap focus and return it when closed</li>
            <li>• ESC key closes the dialog by default</li>
            <li>• Clicking the overlay closes the dialog</li>
            <li>• DialogTitle is required for accessibility (screen readers)</li>
            <li>
              • DialogDescription provides context and is announced by screen
              readers
            </li>
            <li>• Use appropriate dialog sizes based on content (don't force scrolling)</li>
            <li>• Destructive actions should use warning colors and confirmation</li>
            <li>• Form dialogs should have clear submit/cancel actions</li>
            <li>• Success/error dialogs should be clear and actionable</li>
            <li>• Avoid nested dialogs - they create poor UX</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
