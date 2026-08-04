"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Users,
  Star,
  Heart,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchInput } from "@/components/search-input";
import { SpaceImage } from "@/components/space-image";

// Explorar Espacios (AF-006 / CU-006-002). Pantalla de exploracion con el
// buscador como elemento central. UI de ejemplo, sin funcionalidad.

const FILTERS = [
  { label: "Ubicación", value: "Rosario, Santa Fe" },
  { label: "Categoría", value: "Social" },
  { label: "Capacidad", value: "200+ personas" },
  { label: "Fecha", value: "19/07/2026" },
];

const SPACES = [
  {
    id: "1",
    name: "Salón Imperial",
    institution: "Eventos Pellegrini",
    location: "Av. Pellegrini 1234",
    capacity: 200,
    price: 50000,
    rating: 4.3,
    category: "Social",
    categoryVariant: "secondary" as const,
  },
  {
    id: "2",
    name: "Auditorio Gral",
    institution: "Centro de Convenciones",
    location: "Bv. Oroño 890",
    capacity: 350,
    price: 120000,
    rating: 4.8,
    category: "Conferencia",
    categoryVariant: "info" as const,
  },
  {
    id: "3",
    name: "Terraza Norte",
    institution: "Rooftop Rioja",
    location: "Rioja 2100",
    capacity: 120,
    price: 95000,
    rating: 4.2,
    category: "Social",
    categoryVariant: "secondary" as const,
  },
  {
    id: "4",
    name: "Sala Ejecutiva",
    institution: "Torre Libertad",
    location: "Córdoba 1500",
    capacity: 40,
    price: 45000,
    rating: 4.6,
    category: "Corporativo",
    categoryVariant: "default" as const,
  },
  {
    id: "5",
    name: "Espacio Cultural Sur",
    institution: "Fundación Arte Vivo",
    location: "San Martín 780",
    capacity: 150,
    price: 70000,
    rating: 4.5,
    category: "Cultural",
    categoryVariant: "default" as const,
  },
  {
    id: "6",
    name: "Quinta Los Naranjos",
    institution: "Eventos al Aire Libre",
    location: "Funes, Santa Fe",
    capacity: 300,
    price: 140000,
    rating: 4.9,
    category: "Social",
    categoryVariant: "secondary" as const,
  },
];

export default function ExplorePage() {
  const [query, setQuery] = useState("");

  return (
    <div className="space-y-6 pb-8 md:pb-6">
      {/* Header */}
      <section>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Explorar espacios
        </h1>
        <p className="mt-1 text-sm text-neutral-500 sm:text-base">
          Encontr&aacute; el espacio perfecto para tu pr&oacute;ximo evento.
        </p>
      </section>

      {/* Central search + filters */}
      <section className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Buscar por nombre, zona o tipo de espacio..."
            className="flex-1"
          />
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
            </Button>
            <Button variant="gradient" className="gap-2 shadow-lg shadow-primary-500/20">
              <Search className="h-4 w-4" />
              Buscar
            </Button>
          </div>
        </div>

        {/* Active filter chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-600 transition-colors hover:border-primary-200 hover:bg-primary-50"
            >
              <span className="text-neutral-400">{f.label}:</span>
              <span className="font-semibold text-neutral-800">{f.value}</span>
              <ChevronDown className="h-3 w-3 text-neutral-400" />
            </button>
          ))}
        </div>
      </section>

      {/* Results */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-neutral-500">
            <span className="font-bold text-neutral-900">{SPACES.length}</span>{" "}
            espacios encontrados
          </p>
          <button className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-primary-600">
            Ordenar por: <span className="font-semibold text-neutral-800">Recomendados</span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPACES.map((space) => (
            <Link
              key={space.id}
              href={`/client/explore/${space.id}`}
              className="group overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md"
            >
              {/* Image */}
              <SpaceImage className="h-40" iconClassName="h-9 w-9">
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2.5 pt-8">
                  <h3 className="truncate text-sm font-bold text-white">
                    {space.name}
                  </h3>
                  <p className="truncate text-[11px] text-white/80">
                    {space.institution}
                  </p>
                </div>
                <Badge
                  variant="default"
                  size="sm"
                  className="absolute right-2.5 top-2.5 bg-white/90 text-neutral-800 backdrop-blur-sm"
                >
                  {space.category}
                </Badge>
                <span className="absolute left-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-neutral-500 backdrop-blur-sm transition-all group-hover:text-error-500">
                  <Heart className="h-3.5 w-3.5" />
                </span>
              </SpaceImage>

              {/* Details */}
              <div className="p-3.5">
                <div className="flex items-center justify-between text-[11px] text-neutral-500">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {space.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {space.capacity}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-[10px] text-neutral-400">desde</span>
                    <span className="font-heading text-base font-bold text-neutral-900">
                      ${space.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-warning-500 text-warning-500" />
                    <span className="text-xs font-bold text-neutral-700">
                      {space.rating}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
