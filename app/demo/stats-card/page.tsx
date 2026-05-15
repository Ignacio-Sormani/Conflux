"use client";

import { MiniStatCard, MiniStatDivider } from "@/components/mini-stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Calendar,
  DollarSign,
  Building2,
  Users,
  Star,
  Clock,
  CheckCircle2,
  XCircle,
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

export default function StatsCardDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">
            Mini Stat Card
          </h1>
          <p className="mt-2 text-lg text-neutral-600">
            Compact stat cards for inline metric strips in Conflux dashboards.
          </p>
        </div>

        {/* Basic Stats */}
        <DemoSection
          title="Basic Color Variants"
          description="Five built-in color schemes"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <MiniStatCard
              icon={Building2}
              value="156"
              label="Total"
              color="primary"
            />
            <MiniStatCard
              icon={CheckCircle2}
              value="142"
              label="Activas (91%)"
              color="success"
              valueColor="text-success-600"
            />
            <MiniStatCard
              icon={XCircle}
              value="14"
              label="Inactivas"
              color="neutral"
              valueColor="text-neutral-600"
            />
            <MiniStatCard
              icon={Star}
              value="4.8"
              label="Rating"
              color="error"
            />
            <MiniStatCard
              icon={Users}
              value="8,492"
              label="Usuarios"
              color="secondary"
            />
          </div>
          <CodeBlock
            code={`<MiniStatCard
  icon={Building2}
  value="156"
  label="Total"
  color="primary"
/>`}
          />
        </DemoSection>

        {/* With Divider */}
        <DemoSection
          title="Stats Strip with Divider"
          description="Use MiniStatDivider to separate groups of related stats"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            <MiniStatCard
              icon={Calendar}
              value="1,284"
              label="Reservas"
              color="primary"
            />
            <MiniStatCard
              icon={CheckCircle2}
              value="1,180"
              label="Confirmadas"
              color="success"
              valueColor="text-success-600"
            />
            <MiniStatCard
              icon={Clock}
              value="104"
              label="Pendientes"
              color="neutral"
              valueColor="text-neutral-600"
            />
            <MiniStatDivider />
            <MiniStatCard
              icon={DollarSign}
              value="$94.2K"
              label="Ingresos"
              color="success"
            />
            <MiniStatCard
              icon={Building2}
              value="156"
              label="Espacios"
              color="secondary"
            />
            <MiniStatCard
              icon={Users}
              value="8,492"
              label="Usuarios"
              color="primary"
            />
          </div>
          <CodeBlock
            code={`<div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
  <MiniStatCard icon={Calendar} value="1,284" label="Reservas" color="primary" />
  <MiniStatCard icon={CheckCircle2} value="1,180" label="Confirmadas" color="success" />
  <MiniStatCard icon={Clock} value="104" label="Pendientes" color="neutral" />
  <MiniStatDivider />
  <MiniStatCard icon={DollarSign} value="$94.2K" label="Ingresos" color="success" />
  ...
</div>`}
          />
        </DemoSection>

        {/* Dashboard Example */}
        <DemoSection title="Dashboard Example">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MiniStatCard
                icon={Calendar}
                value="24"
                label="Hoy"
                color="primary"
              />
              <MiniStatCard
                icon={Clock}
                value="8"
                label="Pendientes"
                color="error"
              />
              <MiniStatCard
                icon={Star}
                value="4.8"
                label="Rating"
                color="secondary"
              />
              <MiniStatCard
                icon={Users}
                value="76%"
                label="Ocupación"
                color="success"
                valueColor="text-success-600"
              />
            </div>
          </div>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>
              - Use in grid strips (grid-cols-2 to grid-cols-7) to show
              key metrics at a glance
            </li>
            <li>
              - Use MiniStatDivider to visually separate groups of related stats
            </li>
            <li>
              - Use valueColor to semantically color values (e.g.
              text-success-600 for active counts)
            </li>
            <li>- Keep labels concise (1-2 words)</li>
            <li>
              - Choose color variants that match the semantic meaning of the
              stat
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
