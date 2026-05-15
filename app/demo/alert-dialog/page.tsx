"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Trash2, X, AlertTriangle, LogOut, Archive } from "lucide-react";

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

export default function AlertDialogDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Alert Dialog</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Confirmation dialogs for critical and destructive actions in Conflux.
          </p>
        </div>

        {/* Destructive Actions */}
        <DemoSection
          title="Destructive Actions"
          description="Confirm before deleting or removing data"
        >
          <div className="flex flex-wrap gap-3">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Booking
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your booking for Grand Conference
                    Hall on March 15, 2026. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-error-500 hover:bg-error-600"
                    onClick={() => toast.success("Booking deleted")}
                  >
                    Delete Booking
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Space
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Event Space?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete "Grand Conference Hall" and remove
                    it from all listings. Active bookings will be cancelled. This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Space</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-error-500 hover:bg-error-600"
                    onClick={() => toast.error("Space deleted")}
                  >
                    Delete Space
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <CodeBlock
            code={`<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
      <AlertDialogDescription>
        This action cannot be undone.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction
        className="bg-error-500"
        onClick={() => handleDelete()}
      >
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`}
          />
        </DemoSection>

        {/* Warning Actions */}
        <DemoSection
          title="Warning Actions"
          description="Confirm important but reversible actions"
        >
          <div className="flex flex-wrap gap-3">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">
                  <X className="mr-2 h-4 w-4" />
                  Cancel Event
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Event?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Canceling "Corporate Summit 2026" will notify all attendees and
                    release the booked space. You can rebook this space later if
                    needed.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep Event</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-warning-500 hover:bg-warning-600"
                    onClick={() => toast.warning("Event cancelled")}
                  >
                    Cancel Event
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">
                  <Archive className="mr-2 h-4 w-4" />
                  Archive Space
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Archive this space?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This space will be hidden from public listings but can be
                    restored later. Active bookings will remain unchanged.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => toast.info("Space archived")}
                  >
                    Archive Space
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <CodeBlock
            code={`<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="outline">Cancel Event</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Cancel Event?</AlertDialogTitle>
      <AlertDialogDescription>
        This will notify attendees and release the space.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep Event</AlertDialogCancel>
      <AlertDialogAction
        className="bg-warning-500"
        onClick={() => handleCancel()}
      >
        Cancel Event
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`}
          />
        </DemoSection>

        {/* Logout Confirmation */}
        <DemoSection
          title="Session Actions"
          description="Confirm logout and session changes"
        >
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Logout from Conflux?</AlertDialogTitle>
                <AlertDialogDescription>
                  You will need to sign in again to access your bookings and
                  spaces.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Stay Logged In</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => toast.info("Logged out successfully")}
                >
                  Logout
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <CodeBlock
            code={`<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button>Logout</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>Logout from Conflux?</AlertDialogTitle>
      <AlertDialogDescription>
        You will need to sign in again.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Stay Logged In</AlertDialogCancel>
      <AlertDialogAction>Logout</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>`}
          />
        </DemoSection>

        {/* Complete Example */}
        <DemoSection title="Complete Booking Card Example">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Grand Conference Hall</CardTitle>
                  <p className="text-sm text-neutral-600">
                    March 15, 2026 • 9:00 AM - 5:00 PM
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="flex-1">
                      <X className="mr-2 h-4 w-4" />
                      Cancel Booking
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-warning-100 p-2">
                          <AlertTriangle className="h-5 w-5 text-warning-600" />
                        </div>
                        <div>
                          <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
                        </div>
                      </div>
                      <AlertDialogDescription className="pt-2">
                        You're about to cancel your booking for Grand Conference
                        Hall on March 15, 2026. A full refund will be processed
                        within 3-5 business days.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-warning-500 hover:bg-warning-600"
                        onClick={() =>
                          toast.warning("Booking cancelled", {
                            description: "Refund will be processed in 3-5 days",
                          })
                        }
                      >
                        Cancel Booking
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="flex-1">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-error-100 p-2">
                          <Trash2 className="h-5 w-5 text-error-600" />
                        </div>
                        <div>
                          <AlertDialogTitle>
                            Delete booking permanently?
                          </AlertDialogTitle>
                        </div>
                      </div>
                      <AlertDialogDescription className="pt-2">
                        This will permanently delete the booking record. This
                        action cannot be undone and no refund will be issued.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-error-500 hover:bg-error-600"
                        onClick={() => toast.error("Booking deleted permanently")}
                      >
                        Delete Permanently
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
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
            <li>• Use for destructive actions (delete, cancel, logout)</li>
            <li>• Always explain what will happen clearly</li>
            <li>• Use red/error styling for permanent deletions</li>
            <li>• Use orange/warning styling for reversible actions</li>
            <li>• Include specific details (dates, names) in description</li>
            <li>• Make cancel button easy to find and click</li>
            <li>• Avoid for routine actions (use toast instead)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
