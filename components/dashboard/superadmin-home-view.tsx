import { CalendarCheck, Crown, Percent, Users } from "lucide-react";
import { StatCard } from "@/components/work-screen/stat-card";
import { formatArs } from "@/lib/currency";
import type { PlatformMetrics } from "@/lib/data/dashboards";

// The global metrics of the platform: each one for the current month, with the
// total below. No history, charts or exports.
export function SuperadminHomeView({ metrics }: { metrics: PlatformMetrics }) {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">Hola, {metrics.firstname}</h1>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          iconClass="bg-primary-100 text-primary-600"
          label="Reservas del mes"
          value={metrics.bookings.month}
          caption={`${metrics.bookings.total} en total`}
        />
        <StatCard
          icon={Percent}
          iconClass="bg-gradient-to-br from-primary-500 to-secondary-500 text-white"
          label="Ingresos por comisiones del mes"
          value={formatArs(metrics.commissions.month)}
          caption={`${formatArs(metrics.commissions.total)} en total`}
        />
        <StatCard
          icon={Crown}
          iconClass="bg-secondary-100 text-secondary-600"
          label="Ingresos por planes del mes"
          value={formatArs(metrics.plans.month)}
          caption={`${formatArs(metrics.plans.total)} en total`}
        />
        <StatCard
          icon={Users}
          iconClass="bg-success-100 text-success-600"
          label="Usuarios registrados"
          value={metrics.users.total}
          caption={`${metrics.users.clients} clientes y ${metrics.users.admins} administradores`}
        />
      </div>
    </div>
  );
}
