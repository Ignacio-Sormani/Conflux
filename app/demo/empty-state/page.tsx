"use client";

import { ListEmptyState } from "@/components/list-empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Search,
  Calendar,
  Building2,
  Users,
  Inbox,
  FileQuestion,
  AlertCircle,
  Plus,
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

export default function EmptyStateDemo() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-neutral-900">
            List Empty State
          </h1>
          <p className="mt-2 text-lg text-neutral-600">
            Compact empty states for lists, tables, and filtered views in
            Conflux.
          </p>
        </div>

        {/* With Clear Filters */}
        <DemoSection
          title="With Clear Filters"
          description="Use onClearFilters when empty state is caused by active filters"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <ListEmptyState
              icon={Search}
              title="No se encontraron espacios"
              description="Intentá ajustar los filtros o el término de búsqueda."
              onClearFilters={() => toast.info("Filtros limpiados")}
            />

            <ListEmptyState
              icon={Users}
              title="No se encontraron usuarios"
              description="Intentá ajustar los filtros o el término de búsqueda."
              onClearFilters={() => toast.info("Filtros limpiados")}
              clearLabel="Resetear filtros"
            />
          </div>
          <CodeBlock
            code={`import { ListEmptyState } from "@/components/list-empty-state";

<ListEmptyState
  icon={Search}
  title="No se encontraron espacios"
  description="Intentá ajustar los filtros..."
  onClearFilters={() => clearFilters()}
/>`}
          />
        </DemoSection>

        {/* With Action */}
        <DemoSection
          title="With Action Button"
          description="Use action prop for creation prompts when there's no data yet"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <ListEmptyState
              icon={Building2}
              title="No hay instituciones"
              description="Comienza creando tu primera institución."
              action={{
                label: "Nueva Institución",
                icon: Plus,
                onClick: () => toast.success("Abriendo formulario"),
              }}
            />

            <ListEmptyState
              icon={Calendar}
              title="No hay reservas"
              description="Explorá los espacios disponibles para hacer tu primera reserva."
              action={{
                label: "Explorar Espacios",
                onClick: () => toast.info("Redirigiendo..."),
              }}
            />
          </div>
          <CodeBlock
            code={`<ListEmptyState
  icon={Building2}
  title="No hay instituciones"
  description="Comienza creando tu primera institución."
  action={{
    label: "Nueva Institución",
    icon: Plus,
    onClick: () => router.push("/new"),
  }}
/>`}
          />
        </DemoSection>

        {/* Informational */}
        <DemoSection
          title="Informational"
          description="Without actions, for purely informational empty states"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <ListEmptyState
              icon={Inbox}
              title="Sin mensajes"
              description="No tenés mensajes en este momento."
            />

            <ListEmptyState
              icon={FileQuestion}
              title="Sin solicitudes pendientes"
              description="Todas las solicitudes fueron procesadas."
            />
          </div>
        </DemoSection>

        {/* In Context */}
        <DemoSection title="In Context">
          <Tabs defaultValue="no-results">
            <TabsList>
              <TabsTrigger value="no-results">Sin resultados</TabsTrigger>
              <TabsTrigger value="no-bookings">Sin reservas</TabsTrigger>
              <TabsTrigger value="error">Error</TabsTrigger>
            </TabsList>

            <TabsContent value="no-results" className="mt-6">
              <Card variant="elevated" className="border border-neutral-100">
                <CardContent className="p-3 sm:p-4">
                  <ListEmptyState
                    icon={Search}
                    title="No se encontraron resultados"
                    description="Intentá con otros términos de búsqueda."
                    onClearFilters={() => toast.info("Filtros limpiados")}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="no-bookings" className="mt-6">
              <Card variant="elevated" className="border border-neutral-100">
                <CardContent className="p-3 sm:p-4">
                  <ListEmptyState
                    icon={Calendar}
                    title="No hay reservas"
                    description="Explorá los espacios disponibles para hacer tu primera reserva."
                    action={{
                      label: "Explorar Espacios",
                      onClick: () => toast.info("Redirigiendo..."),
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="error" className="mt-6">
              <Card variant="elevated" className="border border-neutral-100">
                <CardContent className="p-3 sm:p-4">
                  <ListEmptyState
                    icon={AlertCircle}
                    title="Error al cargar datos"
                    description="No se pudo conectar con el servidor. Intentá de nuevo."
                    action={{
                      label: "Reintentar",
                      onClick: () => toast.info("Reintentando..."),
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </DemoSection>

        {/* Best Practices */}
        <div className="mt-16 rounded-lg border-2 border-primary-200 bg-primary-50 p-6">
          <h3 className="mb-2 text-lg font-semibold text-primary-900">
            Best Practices
          </h3>
          <ul className="space-y-2 text-sm text-primary-800">
            <li>
              - Use <code>onClearFilters</code> when the empty state is caused
              by search/filter criteria
            </li>
            <li>
              - Use <code>action</code> when there&apos;s no data yet and the
              user should create something
            </li>
            <li>
              - <code>action</code> takes precedence over{" "}
              <code>onClearFilters</code> if both are provided
            </li>
            <li>- Keep titles concise and in Spanish for the Conflux UI</li>
            <li>- Use context-appropriate icons (Search for no results, Calendar for bookings, etc.)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
