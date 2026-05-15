"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Info,
  AlertTriangle,
  Calendar,
  Trash2,
  Send,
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

export default function ToastDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Toast</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Non-blocking notification messages using Sonner in Conflux.
          </p>
        </div>

        {/* Basic Toasts */}
        <DemoSection
          title="Basic Toast Types"
          description="Success, error, info, and warning notifications"
        >
          <div className="flex flex-wrap gap-3">
            <Button
              variant="default"
              onClick={() =>
                toast.success("Booking confirmed!", {
                  description: "Grand Conference Hall - March 15, 2026",
                })
              }
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Success Toast
            </Button>
            <Button
              variant="destructive"
              onClick={() =>
                toast.error("Payment failed", {
                  description: "Please check your payment details and try again.",
                })
              }
            >
              <XCircle className="mr-2 h-4 w-4" />
              Error Toast
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                toast.info("New message from admin", {
                  description: "Your booking request is under review.",
                })
              }
            >
              <Info className="mr-2 h-4 w-4" />
              Info Toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast.warning("Space availability limited", {
                  description: "Only 2 dates available this month.",
                })
              }
            >
              <AlertTriangle className="mr-2 h-4 w-4" />
              Warning Toast
            </Button>
          </div>
          <CodeBlock
            code={`import { toast } from "sonner";

toast.success("Booking confirmed!", {
  description: "Grand Conference Hall - March 15, 2026"
});

toast.error("Payment failed", {
  description: "Please check your details."
});

toast.info("New message from admin");

toast.warning("Limited availability");`}
          />
        </DemoSection>

        {/* Toast with Actions */}
        <DemoSection
          title="Toast with Actions"
          description="Add clickable actions to toasts"
        >
          <div className="flex flex-wrap gap-3">
            <Button
              variant="gradient"
              onClick={() =>
                toast("Reminder: Event tomorrow", {
                  description: "Corporate Summit at 9:00 AM",
                  action: {
                    label: "View Event",
                    onClick: () => toast.info("Opening event details..."),
                  },
                })
              }
            >
              <Calendar className="mr-2 h-4 w-4" />
              Toast with Action
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                toast.success("Booking saved as draft", {
                  description: "You can complete it later",
                  action: {
                    label: "Complete Now",
                    onClick: () => toast.info("Opening booking form..."),
                  },
                })
              }
            >
              <Send className="mr-2 h-4 w-4" />
              Draft Saved
            </Button>
          </div>
          <CodeBlock
            code={`toast("Reminder: Event tomorrow", {
  description: "Corporate Summit at 9:00 AM",
  action: {
    label: "View Event",
    onClick: () => console.log("View clicked")
  }
});`}
          />
        </DemoSection>

        {/* Simple Toasts */}
        <DemoSection
          title="Simple Toasts"
          description="Toast without description"
        >
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => toast("Settings saved successfully")}
            >
              Simple Success
            </Button>
            <Button
              variant="outline"
              onClick={() => toast("File uploaded")}
            >
              Simple Message
            </Button>
            <Button
              variant="outline"
              onClick={() => toast("Copied to clipboard")}
            >
              Clipboard
            </Button>
          </div>
          <CodeBlock
            code={`toast("Settings saved successfully");
toast("File uploaded");
toast("Copied to clipboard");`}
          />
        </DemoSection>

        {/* Conflux Use Cases */}
        <DemoSection
          title="Conflux Use Cases"
          description="Common scenarios in the app"
        >
          <Card>
            <CardHeader>
              <CardTitle>Common Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.success("Space created successfully", {
                      description: "Grand Conference Hall is now live",
                    })
                  }
                  className="justify-start"
                >
                  Create Space
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.success("Booking approved", {
                      description: "Client has been notified",
                    })
                  }
                  className="justify-start"
                >
                  Approve Booking
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.warning("Booking cancelled", {
                      description: "Refund will be processed in 3-5 days",
                    })
                  }
                  className="justify-start"
                >
                  Cancel Booking
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.error("Unable to delete space", {
                      description: "Space has active bookings",
                    })
                  }
                  className="justify-start"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete (Error)
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.success("Payment processed", {
                      description: "$2,500 - Grand Conference Hall",
                    })
                  }
                  className="justify-start"
                >
                  Process Payment
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    toast.info("Request submitted", {
                      description: "Admin will review within 24 hours",
                    })
                  }
                  className="justify-start"
                >
                  Submit Request
                </Button>
              </div>
            </CardContent>
          </Card>
          <CodeBlock
            code={`// Create space
toast.success("Space created successfully", {
  description: "Grand Conference Hall is now live"
});

// Approve booking
toast.success("Booking approved", {
  description: "Client has been notified"
});

// Cancel with refund info
toast.warning("Booking cancelled", {
  description: "Refund will be processed in 3-5 days"
});

// Error with context
toast.error("Unable to delete space", {
  description: "Space has active bookings"
});`}
          />
        </DemoSection>

        {/* Loading States */}
        <DemoSection
          title="Promise-based Toasts"
          description="Show loading, success, and error states"
        >
          <div className="flex flex-wrap gap-3">
            <Button
              variant="gradient"
              onClick={() => {
                toast.promise(
                  new Promise((resolve) => setTimeout(resolve, 2000)),
                  {
                    loading: "Creating booking...",
                    success: "Booking created successfully!",
                    error: "Failed to create booking",
                  }
                );
              }}
            >
              Promise Toast (Success)
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                toast.promise(
                  new Promise((_, reject) => setTimeout(reject, 2000)),
                  {
                    loading: "Processing payment...",
                    success: "Payment completed!",
                    error: "Payment failed - please try again",
                  }
                );
              }}
            >
              Promise Toast (Error)
            </Button>
          </div>
          <CodeBlock
            code={`toast.promise(
  fetch('/api/create-booking'),
  {
    loading: "Creating booking...",
    success: "Booking created successfully!",
    error: "Failed to create booking"
  }
);`}
          />
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use success toasts for completed actions (booking confirmed)</li>
            <li>• Use error toasts with clear next steps (payment failed + retry)</li>
            <li>• Use info toasts for system messages (admin notifications)</li>
            <li>• Use warning toasts for reversible actions (booking cancelled)</li>
            <li>• Add descriptions for important context</li>
            <li>• Include actions when user can respond (View, Undo, Retry)</li>
            <li>• Keep messages brief and actionable</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
