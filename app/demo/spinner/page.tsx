"use client";

import { Spinner } from "@/components/ui/spinner";
import { Card } from "@/components/ui/card";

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

export default function SpinnerDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">Spinner</h1>
          <p className="mt-2 text-lg text-neutral-600">
            Loading indicators for async operations in Conflux.
          </p>
        </div>

        {/* Sizes */}
        <DemoSection title="Sizes" description="Three size variants">
          <div className="flex items-end gap-6">
            <div className="text-center">
              <Spinner size="sm" />
              <p className="mt-2 text-xs text-neutral-600">Small</p>
            </div>
            <div className="text-center">
              <Spinner size="md" />
              <p className="mt-2 text-xs text-neutral-600">Medium</p>
            </div>
            <div className="text-center">
              <Spinner size="lg" />
              <p className="mt-2 text-xs text-neutral-600">Large</p>
            </div>
          </div>
          <CodeBlock
            code={`<Spinner size="sm" />
<Spinner size="md" />
<Spinner size="lg" />`}
          />
        </DemoSection>

        {/* With Text */}
        <DemoSection title="With Text" description="Loading messages">
          <Card className="p-6">
            <div className="flex items-center gap-2">
              <Spinner size="sm" />
              <span className="text-sm">Loading spaces...</span>
            </div>
          </Card>
          <CodeBlock
            code={`<div className="flex items-center gap-2">
  <Spinner size="sm" />
  <span>Loading spaces...</span>
</div>`}
          />
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>• Use for async operations (loading data, submitting forms)</li>
            <li>• Combine with descriptive text for better UX</li>
            <li>• Small size works well inline with text</li>
            <li>• Medium/large for full-page loading states</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
