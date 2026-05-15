"use client";

import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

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

export default function ProgressDemo() {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(false);

  const simulateUpload = () => {
    setLoading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setLoading(false);
          toast.success("Upload complete!");
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Progress</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Progress indicators for completion, occupancy, and loading states in Conflux.
          </p>
        </div>

        {/* Basic Progress */}
        <DemoSection
          title="Basic Progress Bars"
          description="Different progress values"
        >
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-900">25% Complete</span>
                <span className="text-neutral-600">25/100</span>
              </div>
              <Progress value={25} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-900">50% Complete</span>
                <span className="text-neutral-600">50/100</span>
              </div>
              <Progress value={50} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-900">75% Complete</span>
                <span className="text-neutral-600">75/100</span>
              </div>
              <Progress value={75} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-900">100% Complete</span>
                <span className="text-neutral-600">100/100</span>
              </div>
              <Progress value={100} />
            </div>
          </div>
          <CodeBlock
            code={`import { Progress } from "@/components/ui/progress";

<Progress value={75} />

// With gradient (default)
<Progress value={85} className="h-3" />`}
          />
        </DemoSection>

        {/* Space Occupancy */}
        <DemoSection
          title="Space Occupancy Overview"
          description="Show booking utilization"
        >
          <Card>
            <CardHeader>
              <CardTitle>Monthly Occupancy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Grand Conference Hall
                  </span>
                  <Badge variant="outline">85% booked</Badge>
                </div>
                <Progress value={85} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Ocean View Ballroom
                  </span>
                  <Badge variant="outline">92% booked</Badge>
                </div>
                <Progress value={92} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Modern Tech Hub
                  </span>
                  <Badge variant="outline">67% booked</Badge>
                </div>
                <Progress value={67} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Rooftop Garden
                  </span>
                  <Badge variant="outline">45% booked</Badge>
                </div>
                <Progress value={45} />
              </div>
            </CardContent>
          </Card>
          <CodeBlock
            code={`<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span>Grand Conference Hall</span>
    <span>85% booked</span>
  </div>
  <Progress value={85} />
</div>`}
          />
        </DemoSection>

        {/* Goals and Targets */}
        <DemoSection title="Goals and Targets" description="Track progress to goals">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Targets</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Booking Goal
                  </span>
                  <span className="text-neutral-600">1,284 / 1,500</span>
                </div>
                <Progress value={85.6} />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Revenue Goal
                  </span>
                  <span className="text-neutral-600">$94.2K / $100K</span>
                </div>
                <Progress value={94.2} />
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    User Registration Goal
                  </span>
                  <span className="text-neutral-600">8,492 / 10,000</span>
                </div>
                <Progress value={84.92} />
              </div>
            </CardContent>
          </Card>
        </DemoSection>

        {/* Upload Progress */}
        <DemoSection title="Upload Progress Example" description="Simulated file upload">
          <Card>
            <CardHeader>
              <CardTitle>File Upload</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-neutral-900">
                    Uploading space images...
                  </span>
                  <span className="text-neutral-600">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>

              <Button
                onClick={simulateUpload}
                disabled={loading}
                variant="gradient"
                className="w-full"
              >
                {loading ? "Uploading..." : "Start Upload"}
              </Button>
            </CardContent>
          </Card>
          <CodeBlock
            code={`const [progress, setProgress] = useState(0);

<Progress value={progress} />

// Update progress programmatically
setProgress((prev) => prev + 10);`}
          />
        </DemoSection>

        {/* Complete Dashboard Example */}
        <DemoSection title="Complete Dashboard Example">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Space Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "Conference Hall", value: 85 },
                  { name: "Ballroom", value: 92 },
                  { name: "Tech Hub", value: 67 },
                ].map((space) => (
                  <div key={space.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{space.name}</span>
                      <span className="text-neutral-600">{space.value}%</span>
                    </div>
                    <Progress value={space.value} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Goals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Bookings", current: 1284, target: 1500 },
                  { label: "Revenue", current: 94200, target: 100000 },
                  { label: "Users", current: 8492, target: 10000 },
                ].map((goal) => (
                  <div key={goal.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{goal.label}</span>
                      <span className="text-neutral-600">
                        {goal.current.toLocaleString()} /{" "}
                        {goal.target.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={(goal.current / goal.target) * 100} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use for goals, occupancy, loading states, and completion</li>
            <li>• Always show current value and context (percentage or count)</li>
            <li>• Update smoothly for better UX (use transitions)</li>
            <li>• Combine with labels and badges for clarity</li>
            <li>• Use gradient style (default) for visual appeal</li>
            <li>• Show multiple progress bars to compare metrics</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
