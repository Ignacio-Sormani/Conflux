"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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

export default function SwitchDemo() {
  const [notifications, setNotifications] = useState(true);
  const [marketing, setMarketing] = useState(false);

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Switch</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Toggle switches for binary on/off settings in Conflux.
          </p>
        </div>

        {/* Basic Usage */}
        <DemoSection title="Basic Usage" description="Simple toggle switches">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Switch
                id="notifications"
                checked={notifications}
                onCheckedChange={setNotifications}
              />
              <Label htmlFor="notifications" className="cursor-pointer">
                Enable notifications
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="marketing"
                checked={marketing}
                onCheckedChange={setMarketing}
              />
              <Label htmlFor="marketing" className="cursor-pointer">
                Marketing emails
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="disabled" disabled />
              <Label htmlFor="disabled">Disabled switch</Label>
            </div>
          </div>
          <CodeBlock
            code={`const [checked, setChecked] = useState(false);

<Switch
  id="notifications"
  checked={checked}
  onCheckedChange={setChecked}
/>
<Label htmlFor="notifications">
  Enable notifications
</Label>`}
          />
        </DemoSection>

        {/* Settings Panel Example */}
        <DemoSection title="Settings Panel Example">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="booking-notifications"
                    className="text-base font-medium"
                  >
                    Booking Updates
                  </Label>
                  <p className="text-sm text-neutral-600">
                    Receive notifications when bookings are confirmed
                  </p>
                </div>
                <Switch id="booking-notifications" defaultChecked />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label
                    htmlFor="email-notifications"
                    className="text-base font-medium"
                  >
                    Email Notifications
                  </Label>
                  <p className="text-sm text-neutral-600">
                    Get email updates about your bookings
                  </p>
                </div>
                <Switch id="email-notifications" />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="marketing-switch" className="text-base font-medium">
                    Marketing Emails
                  </Label>
                  <p className="text-sm text-neutral-600">
                    Receive special offers and promotions
                  </p>
                </div>
                <Switch id="marketing-switch" />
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
            <li>• Use for binary on/off settings, not for navigation</li>
            <li>• Always pair with a clear, descriptive label</li>
            <li>• Show immediate feedback when toggled</li>
            <li>• Use disabled state for unavailable options</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
