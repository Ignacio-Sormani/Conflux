import Link from "next/link";
import { ArrowLeft, CalendarClock, Image as ImageIcon, Info, Layers, Pencil, Star } from "lucide-react";
import { Price } from "@/components/space-management/price";
import { SlotStatusBadge } from "@/components/space-management/space-badges";
import { SpaceStatusButton } from "@/components/space-management/space-status-button";
import { SPACE_CATEGORY_LABELS } from "@/components/spaces/space-labels";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/work-screen/section-card";
import { StatusBadge } from "@/components/work-screen/status-badge";
import type { SpaceDetail as SpaceDetailData } from "@/lib/data/spaces";
import { formatSlotDateTime } from "@/lib/date-format";

function SectionEditButton({ href }: { href: string }) {
  return (
    <Button asChild variant="ghost" size="sm" className="text-primary-600">
      <Link href={href}>
        <Pencil className="size-3.5" />
        Editar
      </Link>
    </Button>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 py-2">
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="text-sm font-medium text-neutral-900">{children}</dd>
    </div>
  );
}

const TABLE = "w-full text-sm [&_td]:px-3 [&_td]:py-2.5 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:text-neutral-500";


function formatRating(value: number) {
  return value.toLocaleString("es-AR", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
}

interface SpaceDetailProps {
  space: SpaceDetailData;
  // The Super Admin moderates the space: read only, with its administration, and
  // only its status can change.
  moderation?: { administration: { name: string; isActive: boolean } };
}

export function SpaceDetail({ space, moderation }: SpaceDetailProps) {
  const detailHref = `/admin/spaces/${space.id}`;
  const editHref = `${detailHref}/edit`;
  const sectionEdit = (panel: string) => !moderation && <SectionEditButton href={`${detailHref}/${panel}`} />;

  return (
    <div className="space-y-5 md:space-y-6">
      <Link
        href={moderation ? "/superadmin/spaces" : "/admin/spaces"}
        className="inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-primary-600 md:min-h-8"
      >
        <ArrowLeft className="size-4" />
        Volver a Espacios
      </Link>

      <header className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-neutral-200 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 space-y-1.5">
          <h1 className="truncate font-heading text-2xl font-bold text-neutral-900">{space.name}</h1>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600">
            <span className="flex items-center gap-2">
              Estado: <StatusBadge isActive={space.isActive} />
            </span>
            {moderation && (
              <span className="flex items-center gap-2">
                Administración: <span className="font-medium text-neutral-900">{moderation.administration.name}</span>
                <StatusBadge isActive={moderation.administration.isActive} feminine />
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-2">
          {!moderation && (
            <Button asChild variant="outline">
              <Link href={editHref}>
                <Pencil className="size-4" />
                Editar
              </Link>
            </Button>
          )}
          <SpaceStatusButton space={{ id: space.id, name: space.name, isActive: space.isActive }} />
        </div>
      </header>

      <SectionCard icon={Info} title="Información general">
        <dl className="divide-y divide-neutral-100">
          <InfoRow label="Categoría">{SPACE_CATEGORY_LABELS[space.category]}</InfoRow>
          <InfoRow label="Capacidad">{space.capacity} personas</InfoRow>
          <InfoRow label="Calle">{space.street}</InfoRow>
          <InfoRow label="Número">{space.number}</InfoRow>
          <InfoRow label="Localidad">{space.city}</InfoRow>
          <InfoRow label="Provincia">{space.province}</InfoRow>
          <InfoRow label="Descripción">{space.description ?? "—"}</InfoRow>
        </dl>
      </SectionCard>

      <SectionCard icon={ImageIcon} title="Imágenes" aside={sectionEdit("images")}>
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {space.images.map((image, index) => (
            <li key={image.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- the URL comes from the file storage */}
              <img
                src={image.url}
                alt={`${space.name}, imagen ${index + 1}`}
                className="aspect-square w-full rounded-lg object-cover"
              />
              {index === 0 && (
                <span className="absolute top-1 left-1 rounded-md bg-brand-night/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Principal
                </span>
              )}
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard
        icon={CalendarClock}
        title="Disponibilidad y precios"
        aside={sectionEdit("availability")}
      >
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className="border-b border-neutral-200">
              <tr>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Precio</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {space.slots.map((slot) => (
                <tr key={slot.id}>
                  <td className="whitespace-nowrap tabular-nums text-neutral-700">{formatSlotDateTime(slot.startsAt)}</td>
                  <td className="whitespace-nowrap tabular-nums text-neutral-700">{formatSlotDateTime(slot.endsAt)}</td>
                  <td>
                    <Price amount={slot.basePrice} />
                  </td>
                  <td>
                    <SlotStatusBadge status={slot.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard icon={Layers} title="Servicios" aside={sectionEdit("services")}>
        <div className="overflow-x-auto">
          <table className={TABLE}>
            <thead className="border-b border-neutral-200">
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {space.services.map((service) => (
                <tr key={service.id}>
                  <td className="font-medium text-neutral-900">{service.name}</td>
                  <td className="text-neutral-700">
                    {service.discount === undefined ? "Individual" : `Pack (-${service.discount}%)`}
                  </td>
                  <td>
                    <Price amount={service.price} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        icon={Star}
        title="Calificaciones"
        aside={
          <span className="text-sm text-neutral-600">
            Promedio: <span className="font-semibold text-neutral-900">{formatRating(space.ratingAverage)}/5</span> (
            {space.ratingCount})
          </span>
        }
      >
        <ul className="divide-y divide-neutral-100">
          {space.ratings.map((item) => (
            <li key={item.id} className="py-3 text-sm text-neutral-700">
              <span className="font-semibold text-neutral-900">{item.author}</span>
              {" - "}
              <span className="font-semibold text-warning-700">{item.score}/5</span>
              {item.comment && <> - &quot;{item.comment}&quot;</>}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
