"use client";

import React from "react";
import { IAdministration } from "@/models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Plus,
  Users,
  CheckCircle2,
  XCircle,
  Edit,
  Eye,
  Power,
  MapPin,
  Phone,
  Calendar,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toggleAdministrationStatus } from "@/lib/actions/administrations";
import Link from "next/link";
import { MiniStatCard } from "@/components/mini-stat-card";
import { SearchInput } from "@/components/search-input";
import { FilterChips, FilterGroup } from "@/components/filter-chips";
import { ListEmptyState } from "@/components/list-empty-state";
import { Pagination } from "@/components/ui/pagination";
import {
  ListItem,
  ListItemAvatar,
  ListItemInfo,
  ListItemTitleRow,
  ListItemTitle,
  ListItemDetails,
  ListItemDetail,
  ListItemActions,
  ListItemAction,
} from "@/components/list-item";

interface AdministrationsContentProps {
  data: IAdministration[];
}

export default function AdministrationsContent({
  data,
}: AdministrationsContentProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");
  const PAGE_SIZE = 10;

  // The page belongs to the filters it was picked with, so changing a filter
  // goes back to the first page without an extra render.
  const filterKey = `${searchTerm}|${statusFilter}`;
  const [pagination, setPagination] = React.useState({ key: filterKey, page: 1 });
  const currentPage = pagination.key === filterKey ? pagination.page : 1;
  const setCurrentPage = (page: number) => setPagination({ key: filterKey, page });

  const totalAdministrations = data.length;
  const activeAdministrations = data.filter((i) => i.isActive).length;
  const inactiveAdministrations = totalAdministrations - activeAdministrations;
  const totalAdmins = data.reduce((sum, i) => sum + (i.admins?.length || 0), 0);

  const filteredAdministrations = data.filter((administration) => {
    const matchesSearch = administration.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && administration.isActive) ||
      (statusFilter === "inactive" && !administration.isActive);
    return matchesSearch && matchesStatus;
  });

  const paginatedAdministrations = filteredAdministrations.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleToggleStatus = async (id: string) => {
    await toggleAdministrationStatus(id);
    router.refresh();
  };

  const hasActiveFilters = statusFilter !== "all";

  const activePercent =
    totalAdministrations > 0
      ? Math.round((activeAdministrations / totalAdministrations) * 100)
      : 0;

  const filterGroups: FilterGroup[] = [
    {
      label: "Estado",
      value: statusFilter,
      onChange: setStatusFilter,
      options: [
        { value: "all", label: "Todas" },
        { value: "active", label: "Activas" },
        { value: "inactive", label: "Inactivas" },
      ],
    },
  ];

  const clearAllFilters = () => {
    setStatusFilter("all");
    setSearchTerm("");
  };

  const getAdministrationActions = (
    administration: IAdministration
  ): ListItemAction[] => [
    {
      label: "Ver detalles",
      icon: Eye,
      onClick: () => router.push(`/superadmin/administrations/${administration.id}`),
    },
    {
      label: "Editar",
      icon: Edit,
      onClick: () =>
        router.push(`/superadmin/administrations/${administration.id}/edit`),
    },
    {
      label: administration.isActive ? "Desactivar" : "Activar",
      icon: Power,
      onClick: () => handleToggleStatus(administration.id),
      variant: administration.isActive ? "danger" : "success",
      separator: true,
    },
  ];

  return (
    <div className="space-y-5 md:space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-heading text-2xl font-bold text-neutral-900 sm:text-3xl">
          Administraciones
        </h1>
        <Button asChild variant="gradient">
          <Link href="/superadmin/administrations/create">
            <Plus className="size-4" />
            Nueva Administración
          </Link>
        </Button>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MiniStatCard
          icon={Building2}
          value={totalAdministrations}
          label="Total"
          color="primary"
        />
        <MiniStatCard
          icon={CheckCircle2}
          value={activeAdministrations}
          label={`Activas (${activePercent}%)`}
          color="success"
          valueColor="text-success-600"
        />
        <MiniStatCard
          icon={XCircle}
          value={inactiveAdministrations}
          label="Inactivas"
          color="neutral"
          valueColor="text-neutral-600"
        />
        <MiniStatCard
          icon={Users}
          value={totalAdmins}
          label="Total Admins"
          color="secondary"
        />
      </section>

      <section className="space-y-2.5">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Buscar por nombre..."
        />
        <FilterChips
          groups={filterGroups}
          hasActiveFilters={hasActiveFilters}
          onClear={() => setStatusFilter("all")}
          resultText={`${filteredAdministrations.length} de ${totalAdministrations}`}
        />
      </section>

      <section className="rounded-2xl bg-white p-2 ring-1 ring-neutral-200 sm:p-3">
          <div className="space-y-1.5">
            {filteredAdministrations.length === 0 ? (
              <ListEmptyState
                icon={Building2}
                title="No se encontraron administraciones"
                description={
                  searchTerm || hasActiveFilters
                    ? "Intentá ajustar los filtros o el término de búsqueda."
                    : "Comienza creando tu primera administración."
                }
                onClearFilters={
                  hasActiveFilters || searchTerm ? clearAllFilters : undefined
                }
              />
            ) : (
              paginatedAdministrations.map((administration) => (
                <ListItem key={administration.id}>
                  <ListItemAvatar
                    icon={Building2}
                    showStatus
                    isActive={administration.isActive}
                  />
                  <ListItemInfo>
                    <ListItemTitleRow>
                      <ListItemTitle>{administration.name}</ListItemTitle>
                      <Badge
                        variant={
                          administration.isActive ? "confirmed" : "cancelled"
                        }
                        size="sm"
                        className="hidden gap-0.5 rounded px-1 py-0 text-[9px] leading-4 sm:inline-flex"
                      >
                        {administration.isActive ? "Activa" : "Inactiva"}
                      </Badge>
                    </ListItemTitleRow>
                    <ListItemDetails>
                      <ListItemDetail icon={MapPin}>
                        {administration.address}
                      </ListItemDetail>
                      <ListItemDetail icon={Users} className="hidden md:flex">
                        {administration.admins?.length || 0} admins
                      </ListItemDetail>
                      {administration.phone && (
                        <ListItemDetail icon={Phone} className="hidden lg:flex">
                          {administration.phone}
                        </ListItemDetail>
                      )}
                      <ListItemDetail
                        icon={Calendar}
                        className="hidden lg:flex"
                      >
                        {new Date(administration.createdAt).toLocaleDateString(
                          "es-AR",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </ListItemDetail>
                    </ListItemDetails>
                  </ListItemInfo>

                  <Badge
                    variant={administration.isActive ? "confirmed" : "cancelled"}
                    size="sm"
                    className="gap-0.5 rounded px-1 py-0 text-[9px] leading-4 sm:hidden"
                  >
                    {administration.isActive ? "Activa" : "Inactiva"}
                  </Badge>

                  <ListItemActions
                    actions={getAdministrationActions(administration)}
                  />
                </ListItem>
              ))
            )}
          </div>

          {filteredAdministrations.length > 0 && (
            <Pagination
              currentPage={currentPage}
              totalItems={filteredAdministrations.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="administraciones"
              className="mt-3 border-t border-neutral-100 pt-2.5"
            />
          )}
      </section>
    </div>
  );
}
