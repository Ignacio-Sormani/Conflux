import Link from "next/link";
import { ChevronLeft, Users, MapPin, Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { SpaceImage } from "@/components/space-image";

// Detalle de Espacio (CU-006-005). Ficha con galeria, disponibilidad,
// servicios y calificaciones. UI de ejemplo, sin funcionalidad.

const SLOTS = [
  { date: "Dom 12/07", time: "09:00 – 14:00", price: 50000, busy: false },
  { date: "Dom 12/07", time: "18:00 – 23:00", price: 80000, busy: false },
  { date: "Dom 19/07", time: "10:00 – 16:00", price: 120000, busy: true },
  { date: "Dom 19/07", time: "20:00 – 02:00", price: 180000, busy: false },
];

const SERVICES = [
  { name: "Catering básico", type: "Individual", pack: false, price: 25000 },
  { name: "DJ y sonido", type: "Individual", pack: false, price: 15000 },
  { name: "Iluminación", type: "Individual", pack: false, price: 10000 },
  { name: "Pack Fiesta Total", type: "Pack −10%", pack: true, price: 45000 },
];

const REVIEWS = [
  {
    who: "María G.",
    stars: 5,
    text: "Excelente lugar, muy recomendable. El salón es amplio y bien iluminado.",
  },
  {
    who: "Juan P.",
    stars: 4,
    text: "Buen espacio, buena atención. Volvería a reservar sin dudarlo.",
  },
];

function Stars({ count }: { count: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < count
              ? "h-3.5 w-3.5 fill-warning-500 text-warning-500"
              : "h-3.5 w-3.5 text-neutral-300"
          }
        />
      ))}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 font-heading text-xs font-bold uppercase tracking-wider text-neutral-500">
      {children}
    </h2>
  );
}

export default function SpaceDetailPage() {
  return (
    <div className="space-y-4 pb-8 md:pb-6">
      <Link
        href="/client/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-primary-600"
      >
        <ChevronLeft className="h-4 w-4" />
        Volver a resultados
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        {/* LEFT column */}
        <div className="space-y-6">
          {/* Gallery */}
          <div>
            <SpaceImage
              className="h-80 rounded-2xl"
              iconClassName="h-12 w-12"
              caption="Imagen 1 de 6"
            />
            <div className="mt-2 grid grid-cols-6 gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <SpaceImage
                  key={i}
                  className={
                    "h-14 rounded-lg" +
                    (i === 0 ? " ring-2 ring-primary-500 ring-offset-1" : "")
                  }
                  iconClassName="h-4 w-4"
                />
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <SectionTitle>Descripción</SectionTitle>
            <p className="text-[14.5px] leading-relaxed text-neutral-600">
              Salón de eventos con vista panorámica y terraza privada. Ideal para
              celebraciones y eventos sociales. Ambientes amplios, climatizados y
              con equipamiento audiovisual disponible.
            </p>
          </div>

          {/* Availability */}
          <Card variant="elevated" className="border border-neutral-100">
            <CardContent className="p-5">
              <SectionTitle>Disponibilidad</SectionTitle>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wide text-neutral-500">
                    <th className="pb-2.5 text-left font-semibold">Fecha</th>
                    <th className="pb-2.5 text-left font-semibold">Horario</th>
                    <th className="pb-2.5 text-left font-semibold">Precio</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {SLOTS.map((s, i) => (
                    <tr key={i} className="border-t border-neutral-100">
                      <td className="py-2.5 text-neutral-700">{s.date}</td>
                      <td className="py-2.5 text-neutral-700">{s.time}</td>
                      <td className="py-2.5 font-heading font-bold text-neutral-900">
                        ${s.price.toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right">
                        {s.busy ? (
                          <Badge variant="cancelled" size="sm">
                            Ocupado
                          </Badge>
                        ) : (
                          <Link href="/client/explore/1/book">
                            <Button size="sm">Reservar</Button>
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Services */}
          <Card variant="elevated" className="border border-neutral-100">
            <CardContent className="p-5">
              <SectionTitle>Servicios</SectionTitle>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wide text-neutral-500">
                    <th className="pb-2.5 text-left font-semibold">Nombre</th>
                    <th className="pb-2.5 text-left font-semibold">Tipo</th>
                    <th className="pb-2.5 text-right font-semibold">Precio</th>
                  </tr>
                </thead>
                <tbody>
                  {SERVICES.map((s, i) => (
                    <tr key={i} className="border-t border-neutral-100">
                      <td className="py-2.5 text-neutral-700">{s.name}</td>
                      <td className="py-2.5">
                        <Badge variant={s.pack ? "secondary" : "info"} size="sm">
                          {s.type}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right font-heading font-bold text-neutral-900">
                        ${s.price.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Reviews */}
          <Card variant="elevated" className="border border-neutral-100">
            <CardContent className="p-5">
              <div className="mb-1.5 flex items-center justify-between">
                <SectionTitle>Calificaciones</SectionTitle>
                <div className="flex items-center gap-2 text-sm text-neutral-500">
                  <Stars count={4} />
                  <span>
                    <b className="text-neutral-800">4.3</b>/5 · 12 opiniones
                  </span>
                </div>
              </div>
              {REVIEWS.map((r, i) => (
                <div
                  key={i}
                  className="border-t border-neutral-100 py-3 text-[13.5px]"
                >
                  <div className="mb-1 flex items-center gap-2.5">
                    <span className="font-semibold text-neutral-800">{r.who}</span>
                    <Stars count={r.stars} />
                  </div>
                  <p className="text-neutral-600">{r.text}</p>
                </div>
              ))}
              <button className="mt-2 text-sm font-semibold text-primary-600 hover:text-primary-700">
                Ver todas las calificaciones →
              </button>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT sticky card */}
        <aside>
          <Card
            variant="elevated"
            className="sticky top-20 border border-neutral-100"
          >
            <CardContent className="p-6">
              <h1 className="font-heading text-2xl font-extrabold tracking-tight text-neutral-900">
                Salón Imperial
              </h1>
              <div className="mb-4 mt-2 flex items-center gap-2 text-sm text-neutral-500">
                <Stars count={4} />
                <b className="text-neutral-800">4.3</b> · 12 opiniones
              </div>
              <Badge variant="secondary" size="sm">
                Categoría: Social
              </Badge>

              <div className="my-5 h-px bg-neutral-100" />

              <div className="mb-3 flex items-start gap-2.5 text-[13.5px] text-neutral-700">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                <div>
                  Capacidad
                  <br />
                  <b>200 personas</b>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[13.5px] text-neutral-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                <div>
                  Ubicación
                  <br />
                  <b>Av. Pellegrini 1234</b>
                  <br />
                  Rosario, Santa Fe
                </div>
              </div>

              <div className="my-5 h-px bg-neutral-100" />

              <Button variant="outline" className="w-full gap-2">
                <Heart className="h-4 w-4" />
                Agregar a favoritos
              </Button>
              <p className="my-3 text-center text-[12.5px] text-neutral-500">
                ¿Buscás una propuesta a medida?
              </p>
              <Button variant="gradient" className="w-full">
                Solicitar presupuesto
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
